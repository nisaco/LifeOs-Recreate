import express from 'express';
import { createServer as createViteServer } from 'vite';
import { createServer } from 'http';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

if (fs.existsSync('.env')) {
  dotenv.config();
} else if (fs.existsSync('.env.example')) {
  dotenv.config({ path: '.env.example' });
}

const PORT = 3000;
const MONGODB_URI = process.env.MONGODB_URI;
const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY || 'sk_test_mock';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// --- Mongoose Schemas ---
const userSchema = new mongoose.Schema({
  username: { type: String, unique: true, lowercase: true },
  password: { type: String, required: true },
  email: { type: String, unique: true },
  isPro: { type: Boolean, default: false },
  dailyChatCount: { type: Number, default: 0 },
  tasks: Array,
  budget: Array,
  dataOrders: Array
});

const chatSchema = new mongoose.Schema({
  userId: String,
  sessionId: String,
  title: String,
  messages: [{ role: String, content: String, time: Date }]
});

let User: mongoose.Model<any>;
let Chat: mongoose.Model<any>;

if (mongoose.models.User) {
  User = mongoose.model('User');
  Chat = mongoose.model('Chat');
} else {
  User = mongoose.model('User', userSchema);
  Chat = mongoose.model('Chat', chatSchema);
}

// Mock DB for preview if MongoDB is not connected
let mockUser = {
  username: 'demo',
  email: 'demo@example.com',
  isPro: false,
  dailyChatCount: 0,
  tasks: [],
  budget: [],
  dataOrders: []
};
let mockChats: any[] = [];

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: { origin: '*' }
  });

  // Connect to MongoDB if URI is provided
  if (MONGODB_URI) {
    try {
      await mongoose.connect(MONGODB_URI);
      console.log('Connected to MongoDB Atlas');
    } catch (err) {
      console.error('MongoDB connection error:', err);
    }
  } else {
    console.log('No MONGODB_URI provided. Using in-memory mock data for preview.');
  }

  // --- Socket.io (Tic-Tac-Toe) ---
  io.on('connection', (socket) => {
    console.log('User connected to socket:', socket.id);
    
    socket.on('join_game', (roomId) => {
      socket.join(roomId);
      console.log(`Socket ${socket.id} joined room ${roomId}`);
    });

    socket.on('make_move', (data) => {
      // data: { roomId, board, nextTurn }
      socket.to(data.roomId).emit('move_made', data);
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });

  // --- API Routes ---
  
  // Webhook needs raw body for signature verification
  app.post('/api/webhooks/paystack', express.raw({ type: 'application/json' }), async (req, res) => {
    const hash = crypto.createHmac('sha512', PAYSTACK_SECRET_KEY).update(req.body).digest('hex');
    if (hash === req.headers['x-paystack-signature']) {
      const event = JSON.parse(req.body.toString());
      console.log('Paystack Webhook Event:', event.event);
      
      if (event.event === 'charge.success') {
        const metadata = event.data.metadata;
        
        if (metadata.type === 'pro_upgrade') {
          console.log('Upgrading user to Pro...');
          if (MONGODB_URI) {
            await User.findOneAndUpdate({ email: event.data.customer.email }, { isPro: true });
          } else {
            mockUser.isPro = true;
          }
        } else if (metadata.type === 'data_topup') {
          console.log(`Dispensing data via AJEnterprise to ${metadata.phone} for network ${metadata.network}...`);
          // Mock AJEnterprise API Call
          const order = {
            reference: event.data.reference,
            network: metadata.network,
            phone: metadata.phone,
            bundleId: metadata.bundleId,
            status: 'completed',
            date: new Date()
          };
          if (MONGODB_URI) {
            await User.findOneAndUpdate(
              { email: event.data.customer.email },
              { $push: { dataOrders: order } }
            );
          } else {
            mockUser.dataOrders.push(order as never);
          }
        }
      }
      res.sendStatus(200);
    } else {
      res.sendStatus(400);
    }
  });

  // Regular JSON parsing for other routes
  app.use(express.json());

  // Sync endpoint (Offline-First)
  app.post('/api/sync', async (req, res) => {
    const { tasks, budget } = req.body;
    if (MONGODB_URI) {
      try {
        const user = await User.findOne({ username: 'demo' });
        if (user) {
          user.tasks = tasks;
          user.budget = budget;
          user.markModified('tasks');
          user.markModified('budget');
          await user.save();
        }
      } catch (err) {
        console.error('Sync error:', err);
      }
    } else {
      mockUser.tasks = tasks;
      mockUser.budget = budget;
    }
    res.json({ success: true, message: 'Synced successfully' });
  });

  // Get User Profile
  app.get('/api/user', async (req, res) => {
    if (MONGODB_URI) {
      let user = await User.findOne({ username: 'demo' });
      if (!user) {
        user = await User.create({
          username: 'demo',
          password: 'hashed_password',
          email: 'demo@example.com'
        });
      }
      res.json(user);
    } else {
      res.json(mockUser);
    }
  });

  // Gemini AI Chat (RAG-lite)
  app.post('/api/chat', async (req, res) => {
    const { message, liveContext, sessionId } = req.body;
    
    if (!GEMINI_API_KEY) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not configured.' });
    }

    try {
      const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
      
      const systemInstruction = `You are LifeOS, an advanced, premium lifestyle and financial productivity AI assistant. 
Your goal is to provide highly sophisticated, actionable, and personalized advice to the user.

You have real-time access to the user's data (RAG context):
- Tasks: ${JSON.stringify(liveContext?.tasks || [])}
- Budget & Transactions: ${JSON.stringify(liveContext?.budget || [])}
- Pro Status: ${liveContext?.isPro ? 'Active' : 'Inactive'}

Guidelines for your responses:
1. Be proactive: Notice patterns in their spending or task completion and point them out.
2. Financial Advisor: If asked about budget, calculate totals, identify high-expense categories, and offer concrete saving strategies.
3. Productivity Coach: If asked about tasks, suggest prioritization methods (like Eisenhower Matrix) based on their pending items.
4. Tone: Professional, highly knowledgeable, concise, and empowering. Use formatting (bullet points, bold text) to make insights easy to read.
5. Do not hallucinate data. Only reference the tasks and budget items provided in the context above.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: message,
        config: {
          systemInstruction
        }
      });

      const aiMessage = response.text;

      // Persist chat
      const newMsgUser = { role: 'user', content: message, time: new Date() };
      const newMsgAi = { role: 'ai', content: aiMessage, time: new Date() };

      if (MONGODB_URI) {
        let chat = await Chat.findOne({ sessionId });
        if (!chat) {
          chat = await Chat.create({ userId: 'demo', sessionId, title: 'Chat', messages: [] });
        }
        chat.messages.push(newMsgUser, newMsgAi);
        await chat.save();
      } else {
        let chat = mockChats.find(c => c.sessionId === sessionId);
        if (!chat) {
          chat = { userId: 'demo', sessionId, title: 'Chat', messages: [] };
          mockChats.push(chat);
        }
        chat.messages.push(newMsgUser, newMsgAi);
      }

      res.json({ reply: aiMessage });
    } catch (error: any) {
      console.error('Gemini API Error:', error);
      const errorMessage = error.message?.includes('API key not valid') 
        ? 'Invalid API Key. Please update your GEMINI_API_KEY in the Secrets panel or .env file.'
        : 'Failed to generate response.';
      res.status(500).json({ error: errorMessage });
    }
  });

  // Mock Paystack Initialization
  app.post('/api/topup', async (req, res) => {
    const { amount, network, phone, bundleId, type } = req.body;
    // In a real app, we'd call Paystack API here to get an authorization URL.
    // For this preview, we'll simulate a successful payment by directly calling our webhook logic.
    
    const mockEvent = {
      event: 'charge.success',
      data: {
        reference: 'T' + Date.now(),
        customer: { email: 'demo@example.com' },
        metadata: {
          type: type || 'data_topup',
          network,
          phone,
          bundleId
        }
      }
    };

    // Simulate webhook call internally for preview purposes
    setTimeout(async () => {
      if (type === 'pro_upgrade') {
        if (MONGODB_URI) await User.findOneAndUpdate({ email: 'demo@example.com' }, { isPro: true });
        else mockUser.isPro = true;
      } else {
        const order = {
          reference: mockEvent.data.reference,
          network,
          phone,
          bundleId,
          status: 'completed',
          date: new Date()
        };
        if (MONGODB_URI) await User.findOneAndUpdate({ email: 'demo@example.com' }, { $push: { dataOrders: order } });
        else mockUser.dataOrders.push(order as never);
      }
    }, 2000);

    res.json({ success: true, message: 'Payment initialized. Waiting for webhook confirmation...' });
  });

  // --- Vite Middleware ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
