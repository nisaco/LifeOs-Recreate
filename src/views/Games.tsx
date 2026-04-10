import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Target, Trophy, Gamepad2, Users, Bot, Settings2, Sparkles } from 'lucide-react';
import { io, Socket } from 'socket.io-client';

let socket: Socket;

type Difficulty = 'easy' | 'medium' | 'hard';

export default function Games() {
  const [mode, setMode] = useState<'menu' | 'ai' | 'online'>('menu');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  
  // Tic-Tac-Toe State
  const [board, setBoard] = useState(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [roomId, setRoomId] = useState('');
  const [inGame, setInGame] = useState(false);
  const [playerSymbol, setPlayerSymbol] = useState<'X' | 'O' | null>(null);

  // --- Online Multiplayer Logic ---
  useEffect(() => {
    if (mode === 'online') {
      socket = io();
      
      socket.on('move_made', (data) => {
        setBoard(data.board);
        setIsXNext(data.nextTurn);
      });

      return () => {
        socket.disconnect();
      };
    }
  }, [mode]);

  const joinGame = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomId.trim()) return;
    socket.emit('join_game', roomId);
    setInGame(true);
    setPlayerSymbol(board.every(cell => cell === null) ? 'X' : 'O');
  };

  // --- AI Logic ---
  useEffect(() => {
    if (mode === 'ai' && !isXNext && !calculateWinner(board) && board.some(c => c === null)) {
      // AI's turn (O)
      const timer = setTimeout(() => {
        makeAIMove(board);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isXNext, board, mode, difficulty]);

  const minimax = (boardState: any[], depth: number, isMaximizing: boolean): number => {
    const winner = calculateWinner(boardState);
    if (winner === 'O') return 10 - depth;
    if (winner === 'X') return depth - 10;
    if (boardState.every(cell => cell !== null)) return 0;

    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (boardState[i] === null) {
          boardState[i] = 'O';
          let score = minimax(boardState, depth + 1, false);
          boardState[i] = null;
          bestScore = Math.max(score, bestScore);
        }
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < 9; i++) {
        if (boardState[i] === null) {
          boardState[i] = 'X';
          let score = minimax(boardState, depth + 1, true);
          boardState[i] = null;
          bestScore = Math.min(score, bestScore);
        }
      }
      return bestScore;
    }
  };

  const makeAIMove = (currentBoard: any[]) => {
    const available = currentBoard.map((val, idx) => val === null ? idx : null).filter(val => val !== null) as number[];
    if (available.length === 0) return;

    let moveIndex = -1;

    if (difficulty === 'easy' || (difficulty === 'medium' && Math.random() > 0.5)) {
      // Random move
      moveIndex = available[Math.floor(Math.random() * available.length)];
    } else {
      // Hard move (Minimax)
      let bestScore = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (currentBoard[i] === null) {
          currentBoard[i] = 'O';
          let score = minimax(currentBoard, 0, false);
          currentBoard[i] = null;
          if (score > bestScore) {
            bestScore = score;
            moveIndex = i;
          }
        }
      }
    }

    if (moveIndex !== -1) {
      const newBoard = [...currentBoard];
      newBoard[moveIndex] = 'O';
      setBoard(newBoard);
      setIsXNext(true);
    }
  };

  const handleClick = (index: number) => {
    if (board[index] || calculateWinner(board)) return;
    if (mode === 'online' && !inGame) return;
    if (mode === 'ai' && !isXNext) return; // Wait for AI
    
    const newBoard = [...board];
    newBoard[index] = isXNext ? 'X' : 'O';
    
    setBoard(newBoard);
    setIsXNext(!isXNext);
    
    if (mode === 'online') {
      socket.emit('make_move', {
        roomId,
        board: newBoard,
        nextTurn: !isXNext
      });
    }
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    if (mode === 'online' && inGame) {
      socket.emit('make_move', { roomId, board: Array(9).fill(null), nextTurn: true });
    }
  };

  const winner = calculateWinner(board);
  const isDraw = !winner && board.every(cell => cell !== null);

  return (
    <div className="p-4 md:p-8 space-y-8 relative z-10 max-w-3xl mx-auto pb-24">
      <header className="pt-4 md:pt-0 relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-secondary/30 via-bg-card to-bg-card border border-border-color p-8 shadow-2xl group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-secondary/20 rounded-full blur-3xl -mr-20 -mt-20 group-hover:bg-secondary/30 transition-colors duration-700"></div>
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-[#007AFF]/10 rounded-full blur-3xl -ml-10 -mb-10"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-secondary to-[#007AFF] flex items-center justify-center shadow-lg shadow-secondary/40 border border-white/10">
              <Gamepad2 size={40} className="text-white" />
            </div>
            <div>
              <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-white drop-shadow-sm">Arcade</h1>
              <p className="text-sm font-bold text-secondary mt-2 flex items-center gap-1.5 uppercase tracking-widest">
                <Sparkles size={16} /> Take a quick break
              </p>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence mode="wait">
        {mode === 'menu' && (
          <motion.div 
            key="menu"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8"
          >
            <button 
              onClick={() => { setMode('ai'); resetGame(); }}
              className="bg-bg-card border border-border-color rounded-[2rem] p-8 flex flex-col items-center justify-center gap-6 hover:border-secondary hover:shadow-xl hover:shadow-secondary/10 hover:-translate-y-1 transition-all group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-secondary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div className="w-24 h-24 rounded-full bg-secondary/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-500 border border-secondary/20 shadow-inner relative z-10">
                <Bot size={48} className="text-secondary" />
              </div>
              <div className="text-center relative z-10">
                <h3 className="text-2xl font-black text-white">Play Solo</h3>
                <p className="text-sm font-bold text-text-muted mt-2">Practice offline</p>
              </div>
            </button>

            <button 
              onClick={() => { setMode('online'); resetGame(); }}
              className="bg-bg-card border border-border-color rounded-[2rem] p-8 flex flex-col items-center justify-center gap-6 hover:border-[#007AFF] hover:shadow-xl hover:shadow-[#007AFF]/10 hover:-translate-y-1 transition-all group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-[#007AFF]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div className="w-24 h-24 rounded-full bg-[#007AFF]/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-500 border border-[#007AFF]/20 shadow-inner relative z-10">
                <Users size={48} className="text-[#007AFF]" />
              </div>
              <div className="text-center relative z-10">
                <h3 className="text-2xl font-black text-white">Play Online</h3>
                <p className="text-sm font-bold text-text-muted mt-2">Challenge friends</p>
              </div>
            </button>
          </motion.div>
        )}

        {mode !== 'menu' && (
          <motion.section 
            key="game"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-bg-card border border-border-color rounded-[2rem] p-6 md:p-8 shadow-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-secondary/5 rounded-full blur-3xl -mr-20 -mt-20"></div>
            
            <div className="flex items-center justify-between mb-8 relative z-10">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => { setMode('menu'); setInGame(false); }}
                  className="p-3 bg-bg rounded-xl hover:bg-white/10 transition-colors border border-border-color shadow-sm"
                >
                  <Gamepad2 size={24} className="text-text-secondary" />
                </button>
                <div>
                  <h3 className="text-2xl font-black text-white tracking-tight">Tic-Tac-Toe</h3>
                  <p className="text-sm font-bold text-secondary uppercase tracking-widest mt-1">{mode === 'ai' ? 'Solo' : 'Multiplayer'}</p>
                </div>
              </div>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${winner ? 'bg-[#FFD700]/20 border-[#FFD700]/30 shadow-[0_0_15px_rgba(255,215,0,0.3)]' : 'bg-bg border-border-color'}`}>
                <Trophy size={24} className={winner ? 'text-[#FFD700]' : 'text-text-muted'} />
              </div>
            </div>

            {mode === 'ai' && (
              <div className="flex items-center gap-3 mb-8 bg-bg p-3 rounded-2xl border border-border-color shadow-inner relative z-10">
                <Settings2 size={20} className="text-text-muted ml-3" />
                <span className="text-sm font-black text-text-secondary mr-2 uppercase tracking-widest">Difficulty:</span>
                <div className="flex gap-2 flex-1">
                  {(['easy', 'medium', 'hard'] as Difficulty[]).map(d => (
                    <button
                      key={d}
                      onClick={() => { setDifficulty(d); resetGame(); }}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-black capitalize transition-all ${
                        difficulty === d ? 'bg-gradient-to-r from-secondary to-[#007AFF] text-white shadow-md' : 'text-text-muted hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {mode === 'online' && !inGame ? (
              <form onSubmit={joinGame} className="flex flex-col sm:flex-row gap-4 mb-8 relative z-10">
                <input
                  type="text"
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value)}
                  placeholder="Enter Room ID"
                  className="flex-1 bg-bg border-2 border-border-color rounded-2xl py-4 px-6 text-lg focus:outline-none focus:border-[#007AFF] transition-all font-black text-white shadow-inner"
                  required
                />
                <button 
                  type="submit" 
                  className="bg-gradient-to-r from-[#007AFF] to-[#0056b3] text-white px-8 py-4 rounded-2xl text-lg font-black shadow-lg shadow-[#007AFF]/20 hover:opacity-90 transition-opacity"
                >
                  Join Game
                </button>
              </form>
            ) : (
              <div className="relative z-10">
                <div className="flex justify-between items-center text-sm font-black mb-8">
                  {mode === 'online' ? (
                    <span className="text-text-secondary bg-bg px-4 py-2 rounded-xl border border-border-color shadow-inner uppercase tracking-widest">Room: {roomId}</span>
                  ) : (
                    <span className="text-text-secondary bg-bg px-4 py-2 rounded-xl border border-border-color shadow-inner uppercase tracking-widest">You: X | Computer: O</span>
                  )}
                  
                  <span className={`px-5 py-2 rounded-xl border shadow-sm uppercase tracking-widest ${
                    winner ? 'bg-[#34C759]/20 border-[#34C759]/30 text-[#34C759]' : 
                    isDraw ? 'bg-[#FFCC00]/20 border-[#FFCC00]/30 text-[#FFCC00]' : 
                    'bg-bg border-border-color text-white'
                  }`}>
                    {winner ? `Winner: ${winner}` : isDraw ? 'Draw!' : `Next: ${isXNext ? 'X' : 'O'}`}
                  </span>
                </div>

                <div className="flex justify-center mb-8">
                  <div className="grid grid-cols-3 gap-3 bg-bg p-3 rounded-[2rem] border border-border-color shadow-inner">
                    {board.map((square, i) => (
                      <button
                        key={i}
                        onClick={() => handleClick(i)}
                        disabled={square !== null || !!winner || (mode === 'ai' && !isXNext)}
                        className="w-24 h-24 sm:w-28 sm:h-28 bg-bg-card rounded-2xl flex items-center justify-center text-5xl sm:text-6xl font-black transition-all hover:bg-white/5 disabled:opacity-100 border border-border-color/50 shadow-sm"
                      >
                        {square && (
                          <motion.span 
                            initial={{ scale: 0, rotate: -45 }} 
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ type: "spring", stiffness: 300, damping: 20 }}
                            className={square === 'X' ? 'text-[#007AFF] drop-shadow-[0_0_10px_rgba(0,122,255,0.5)]' : 'text-secondary drop-shadow-[0_0_10px_rgba(255,45,85,0.5)]'}
                          >
                            {square}
                          </motion.span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <button 
                  onClick={resetGame}
                  className="w-full py-4 rounded-2xl text-lg font-black text-white bg-bg border-2 border-border-color hover:border-secondary hover:bg-secondary/10 transition-all shadow-sm"
                >
                  Restart Game
                </button>
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}

function calculateWinner(squares: any[]) {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}
