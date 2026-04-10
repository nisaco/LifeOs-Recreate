import { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Send, Sparkles, Loader2, Menu, Edit, Bot, Wallet, CheckSquare, Target, Brain, Database } from 'lucide-react';
import Markdown from 'react-markdown';

export default function AIChat() {
  const [messages, setMessages] = useState<{role: string, content: string}[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/user')
      .then(res => res.json())
      .then(data => setUser(data));
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg,
          sessionId: 'session_1', // In a real app, generate or store this
          liveContext: {
            tasks: user?.tasks,
            budget: user?.budget,
            isPro: user?.isPro
          }
        })
      });
      
      const data = await res.json();
      if (res.ok && data.reply) {
        setMessages(prev => [...prev, { role: 'ai', content: data.reply }]);
      } else {
        setMessages(prev => [...prev, { role: 'ai', content: data.error || 'Error: Could not get a response.' }]);
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', content: 'Network error.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-72px)] md:h-screen relative z-10 bg-bg">
      {/* Header */}
      <header className="px-4 md:px-8 py-5 border-b border-border-color/50 flex items-center justify-between bg-bg/80 backdrop-blur-xl sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-chat to-primary flex items-center justify-center shadow-[0_0_20px_rgba(108,99,255,0.4)] border border-white/10 relative overflow-hidden group">
            <div className="absolute inset-0 bg-white/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <Brain size={24} className="text-white relative z-10" />
          </div>
          <div>
            <h2 className="text-xl font-black tracking-tight text-white flex items-center gap-2">
              Assistant
            </h2>
            <p className="text-xs font-bold text-text-muted mt-0.5 flex items-center gap-1.5">
              <Database size={12} className="text-chat" /> Personalized for you
            </p>
          </div>
        </div>
        <button className="w-10 h-10 rounded-xl bg-bg-card border border-border-color flex items-center justify-center hover:bg-white/5 hover:text-white transition-colors text-text-muted shadow-sm">
          <Edit size={18} />
        </button>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 custom-scrollbar">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-8 max-w-2xl mx-auto">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="relative"
            >
              <div className="absolute inset-0 bg-chat/20 blur-[60px] rounded-full scale-150"></div>
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-bg-card to-bg-elevated border border-border-color flex items-center justify-center relative z-10 shadow-2xl">
                <Brain size={56} className="text-chat drop-shadow-[0_0_15px_rgba(108,99,255,0.5)]" />
              </div>
            </motion.div>
            
            <div>
              <h3 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white via-white to-text-secondary tracking-tighter mb-4">How can I assist you?</h3>
              <p className="text-base font-bold text-text-muted max-w-md mx-auto leading-relaxed">
                Your personal assistant, integrated with your tasks and finances.
              </p>
            </div>
            
            <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
              {[
                { text: 'Analyze my spending habits', icon: Wallet },
                { text: 'Prioritize my pending tasks', icon: CheckSquare },
                { text: 'Give me a 5-min workout', icon: Target }
              ].map((prompt, idx) => (
                <motion.button 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 + 0.3 }}
                  key={prompt.text}
                  onClick={() => setInput(prompt.text)}
                  className="bg-bg-card/50 border border-border-color rounded-2xl p-5 text-sm font-bold text-text-secondary text-left hover:border-chat/50 hover:bg-chat/10 hover:shadow-lg hover:shadow-chat/5 hover:-translate-y-1 transition-all flex flex-col gap-3 group"
                >
                  <div className="w-10 h-10 rounded-xl bg-bg border border-border-color flex items-center justify-center group-hover:bg-chat/20 group-hover:border-chat/30 transition-colors">
                    <prompt.icon size={18} className="text-text-muted group-hover:text-chat transition-colors" />
                  </div>
                  <span className="group-hover:text-white transition-colors">{prompt.text}</span>
                </motion.button>
              ))}
            </div>
          </div>
        )}
        
        {messages.map((msg, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={i}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            {msg.role === 'ai' && (
              <div className="flex items-center gap-2 mb-2 ml-2">
                <Brain size={16} className="text-chat" />
                <span className="text-xs font-black text-chat uppercase tracking-widest">Assistant</span>
              </div>
            )}
            <div className={`max-w-[85%] md:max-w-[75%] px-6 py-4 text-sm md:text-base leading-relaxed shadow-md ${
              msg.role === 'user' 
                ? 'bg-gradient-to-br from-chat to-primary text-white rounded-[2rem] rounded-br-md' 
                : 'bg-bg-card border border-border-color text-text-primary rounded-[2rem] rounded-bl-md'
            }`}>
              {msg.role === 'ai' ? (
                <div className="markdown-body prose prose-invert prose-sm md:prose-base max-w-none prose-p:leading-relaxed prose-pre:bg-bg prose-pre:border prose-pre:border-border-color prose-pre:rounded-xl prose-a:text-chat">
                  <Markdown>{msg.content}</Markdown>
                </div>
              ) : (
                <span className="font-medium">{msg.content}</span>
              )}
            </div>
          </motion.div>
        ))}
        
        {isLoading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-4 px-6 py-2">
            <div className="w-10 h-10 rounded-full bg-bg-card border border-border-color flex items-center justify-center shadow-sm">
              <Loader2 size={18} className="animate-spin text-chat" />
            </div>
            <span className="text-sm font-black text-transparent bg-clip-text bg-gradient-to-r from-chat to-primary animate-pulse tracking-wide">Thinking...</span>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 md:p-6 bg-bg/80 backdrop-blur-xl border-t border-border-color/50">
        <form onSubmit={sendMessage} className="relative flex items-end gap-3 max-w-4xl mx-auto">
          <div className="relative flex-1 group">
            <div className="absolute -inset-1 bg-gradient-to-r from-chat to-primary rounded-[2rem] blur-md opacity-20 group-focus-within:opacity-40 transition duration-500"></div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything..."
              rows={1}
              className="relative w-full bg-bg-card border-2 border-border-color rounded-[2rem] py-4 px-6 text-base md:text-lg focus:outline-none focus:border-chat transition-all placeholder:text-text-muted/50 font-bold text-white resize-none max-h-[200px] shadow-inner custom-scrollbar"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(e);
                }
              }}
            />
          </div>
          <button 
            type="submit" 
            disabled={!input.trim() || isLoading}
            className="w-14 h-14 rounded-full bg-gradient-to-br from-chat to-primary text-white flex items-center justify-center flex-shrink-0 disabled:opacity-50 disabled:from-bg-card disabled:to-bg-card disabled:text-text-muted disabled:border disabled:border-border-color transition-all mb-1 shadow-xl hover:shadow-chat/30 hover:-translate-y-1"
          >
            <Send size={24} className="ml-1" />
          </button>
        </form>
      </div>
    </div>
  );
}
