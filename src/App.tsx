/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Loader2, 
  Send, 
  AlertCircle, 
  Zap, 
  Terminal, 
  History, 
  Settings2, 
  Layers, 
  Cpu, 
  ShieldCheck,
  ChevronRight,
  Trash2,
  Share2
} from 'lucide-react';

interface Outcome {
  percentage: number;
  description: string;
}

interface SimulationRecord {
  id: string;
  prompt: string;
  outcomes: Outcome[];
  timestamp: number;
}

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [outcomes, setOutcomes] = useState<Outcome[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<SimulationRecord[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [complexity, setComplexity] = useState(75);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to results
  useEffect(() => {
    if (outcomes.length > 0 && !loading) {
      document.getElementById('outcomes-view')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [outcomes, loading]);

  const handleSimulate = async () => {
    if (!prompt.trim()) return;

    setLoading(true);
    setError(null);
    setOutcomes([]);

    try {
      const response = await fetch('http://127.0.0.1:8000/api/v1/ai/response', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) {
        throw new Error('Simulation engine offline. Check local API connection.');
      }

      const data = await response.json();
      setOutcomes(data.outcomes);
      
      const newRecord: SimulationRecord = {
        id: crypto.randomUUID(),
        prompt: prompt,
        outcomes: data.outcomes,
        timestamp: Date.now(),
      };
      setHistory(prev => [newRecord, ...prev].slice(0, 10));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Critical system failure.');
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = () => setHistory([]);
  const loadFromHistory = (record: SimulationRecord) => {
    setPrompt(record.prompt);
    setOutcomes(record.outcomes);
    setShowHistory(false);
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 font-sans selection:bg-zinc-100 selection:text-black">
      {/* Navigation / Header */}
      <nav className="sticky top-0 z-50 border-b border-zinc-800/50 bg-[#09090B]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-zinc-100 rounded-md flex items-center justify-center text-black">
              <Zap size={18} fill="currentColor" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-sm font-bold tracking-tight uppercase leading-tight">Project Simulator</h1>
              <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Neural Link Active</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setShowHistory(!showHistory)}
              className={`p-2 rounded-lg transition-colors ${showHistory ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-100'}`}
            >
              <History size={20} />
            </button>
            <div className="h-4 w-[1px] bg-zinc-800 mx-2" />
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-zinc-800 bg-zinc-900/50">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
              <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-tighter">Core.v2</span>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col lg:flex-row gap-12">
        {/* Sidebar Controls */}
        <aside className="lg:w-72 shrink-0 space-y-8">
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-zinc-400">
              <Settings2 size={16} />
              <span className="text-xs font-bold uppercase tracking-wider">Parameters</span>
            </div>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-mono text-zinc-500">
                  <span>COMPLEXITY</span>
                  <span>{complexity}%</span>
                </div>
                <input 
                  type="range" 
                  value={complexity}
                  onChange={(e) => setComplexity(Number(e.target.value))}
                  className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-zinc-100" 
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button className="flex items-center gap-2 px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-[10px] font-bold text-zinc-400 hover:border-zinc-700 transition-colors">
                  <Cpu size={12} />
                  GPU_ACCEL
                </button>
                <button className="flex items-center gap-2 px-3 py-2 bg-emerald-950/20 border border-emerald-900/30 rounded-lg text-[10px] font-bold text-emerald-500">
                  <ShieldCheck size={12} />
                  SAFE_MODE
                </button>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-zinc-800/50">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-zinc-400">
                <Layers size={16} />
                <span className="text-xs font-bold uppercase tracking-wider">Session Info</span>
              </div>
            </div>
            <div className="space-y-3 font-mono text-[10px] text-zinc-500 uppercase">
              <div className="flex justify-between p-2 rounded bg-zinc-950">
                <span>Latency</span>
                <span className="text-emerald-500">22ms</span>
              </div>
              <div className="flex justify-between p-2 rounded bg-zinc-950">
                <span>Throughput</span>
                <span className="text-zinc-300">4.2 TB/s</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 max-w-2xl mx-auto lg:mx-0 w-full space-y-12">
          {/* Editor Container */}
          <section className="relative group bg-zinc-900/30 border border-zinc-800 rounded-2xl p-1 overflow-hidden transition-all focus-within:border-zinc-700 focus-within:bg-zinc-900/50">
            <div className="absolute top-0 right-0 p-4 opacity-20 pointer-events-none group-focus-within:opacity-40">
              <Terminal size={40} />
            </div>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="System directive: Describe simulation scenario..."
              className="w-full min-h-[220px] p-8 pb-20 bg-transparent text-lg text-zinc-100 placeholder-zinc-700 focus:outline-none resize-none leading-relaxed font-medium"
            />
            <div className="absolute bottom-6 right-6 left-6 flex items-center justify-between">
              <div className="flex gap-2 text-[10px] font-mono text-zinc-600">
                <span className="px-2 py-1 bg-zinc-950 rounded">RAW_TEXT</span>
                <span className="px-2 py-1 bg-zinc-950 rounded">UTF-8</span>
              </div>
              <button
                onClick={handleSimulate}
                disabled={loading || !prompt.trim()}
                className="flex items-center gap-3 px-8 py-3 bg-zinc-100 text-black rounded-xl font-bold transition-all hover:bg-white active:scale-95 disabled:opacity-30 disabled:pointer-events-none shadow-[0_10px_30px_-10px_rgba(255,255,255,0.2)]"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    <span className="tracking-tighter">RUNNING...</span>
                  </>
                ) : (
                  <>
                    <span className="tracking-tighter">EXECUTE SIMULATION</span>
                    <ChevronRight size={18} />
                  </>
                )}
              </button>
            </div>
          </section>

          {/* Results View */}
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="p-6 bg-red-950/20 border border-red-900/30 rounded-2xl flex items-start gap-4"
              >
                <div className="p-2 bg-red-900/20 rounded-lg text-red-500 mt-1">
                  <AlertCircle size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-red-500 uppercase text-xs tracking-widest mb-1">System Error</h4>
                  <p className="text-zinc-400 text-sm leading-relaxed">{error}</p>
                </div>
              </motion.div>
            )}

            {outcomes.length > 0 && !loading && (
              <motion.div
                key="results"
                id="outcomes-view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4 pt-4"
              >
                <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
                  <div className="space-y-1">
                    <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-zinc-100">Analysis Results</h2>
                    <p className="text-[10px] font-mono text-zinc-500 uppercase">Probabilistic matrix completed at {new Date().toLocaleTimeString()}</p>
                  </div>
                  <button className="p-2 text-zinc-500 hover:text-zinc-100 hover:bg-zinc-900 rounded-lg transition-all">
                    <Share2 size={16} />
                  </button>
                </div>

                <div className="grid gap-4 pt-4">
                  {outcomes.map((outcome, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="group relative bg-[#0F0F12] border border-zinc-800/80 p-8 rounded-3xl hover:border-zinc-500/50 hover:bg-[#151518] transition-all"
                    >
                      <div className="flex flex-col sm:flex-row justify-between gap-8 items-start sm:items-center">
                        <div className="flex-1">
                          <div className="inline-flex items-center gap-2 px-2 py-1 bg-zinc-900 rounded text-[9px] font-mono text-zinc-500 mb-4 uppercase">
                            Scenario #{idx + 1}
                          </div>
                          <p className="text-xl font-medium text-zinc-200 leading-snug lg:text-2xl">
                            {outcome.description}
                          </p>
                        </div>
                        <div className="flex flex-col items-end">
                          <div className="text-6xl font-mono font-extralight tracking-tighter text-white tabular-nums">
                            {outcome.percentage}<span className="text-2xl ml-1 opacity-20">%</span>
                          </div>
                          <span className="text-[9px] font-bold text-zinc-600 uppercase tracking-widest mt-1">Probability</span>
                        </div>
                      </div>
                      
                      {/* Visual progress bar */}
                      <div className="mt-8 h-1 w-full bg-zinc-900 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${outcome.percentage}%` }}
                          transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 + idx * 0.1 }}
                          className="h-full bg-gradient-to-r from-zinc-800 to-zinc-400 group-hover:from-zinc-100 group-hover:to-zinc-100 transition-colors"
                        />
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {loading && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6 py-12"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-zinc-900 rounded-xl flex items-center justify-center border border-zinc-800">
                    <Loader2 className="animate-spin text-zinc-500" size={24} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-100">Computing Matrix</h3>
                    <p className="text-[10px] font-mono text-zinc-500 uppercase mt-1">Cross-referencing timeline variables...</p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="h-[200px] w-full bg-zinc-900/50 border border-zinc-800/50 rounded-3xl animate-pulse" />
                  <div className="h-16 w-full bg-zinc-900/50 border border-zinc-800/50 rounded-2xl animate-pulse" />
                </div>
              </motion.div>
            )}

            {!loading && outcomes.length === 0 && !error && (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-24 border-2 border-dashed border-zinc-900/50 rounded-[40px]"
              >
                <div className="inline-flex p-5 bg-zinc-950 rounded-2xl mb-6 text-zinc-800 border border-zinc-900">
                  <Terminal size={32} />
                </div>
                <h3 className="text-lg font-bold text-zinc-100 uppercase tracking-widest">Awaiting Directives</h3>
                <p className="text-zinc-600 text-sm mt-3 max-w-sm mx-auto leading-relaxed font-medium">
                  Enter a complex situation to initialize the probabilistic forecasting engine.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* History Drawer Overlay */}
      <AnimatePresence>
        {showHistory && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHistory(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-[#0C0C0E] border-l border-zinc-800 z-[70] shadow-2xl overflow-hidden flex flex-col"
            >
              <div className="p-8 pb-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <History size={20} className="text-zinc-500" />
                  <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-100">Log Terminal</h2>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={clearHistory}
                    className="p-2 text-zinc-500 hover:text-red-400 transition-colors"
                    title="Clear All"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              
              <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
                {history.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-zinc-700 font-mono text-[10px] uppercase space-y-4">
                    <History size={40} className="opacity-10" />
                    <p>No records found in local storage</p>
                  </div>
                ) : (
                  history.map((record) => (
                    <button
                      key={record.id}
                      onClick={() => loadFromHistory(record)}
                      className="w-full text-left bg-zinc-900 border border-zinc-800/50 p-5 rounded-2xl hover:border-zinc-500 group transition-all"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-mono text-zinc-600">
                          {new Date(record.timestamp).toLocaleTimeString()}
                        </span>
                        <ChevronRight size={14} className="text-zinc-800 group-hover:text-zinc-100 transition-colors" />
                      </div>
                      <p className="text-xs text-zinc-300 font-medium line-clamp-2 leading-relaxed">
                        {record.prompt}
                      </p>
                      <div className="mt-3 flex items-center gap-2">
                        <div className="h-1 flex-1 bg-zinc-800 rounded-full overflow-hidden">
                          <div className="h-full bg-zinc-600" style={{ width: '40%' }} />
                        </div>
                        <span className="text-[8px] font-mono text-zinc-600 uppercase italic">ARCHIVED</span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Persistent Status Bar */}
      <footer className="fixed bottom-0 left-0 right-0 h-10 border-t border-zinc-800/50 bg-[#09090B]/80 backdrop-blur-md z-40 px-6 hidden sm:block">
        <div className="max-w-7xl mx-auto h-full flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-zinc-600">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-2">
              <div className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse" />
              Engine: Active
            </span>
            <span>Uptime: 242.4h</span>
          </div>
          <div className="flex items-center gap-4">
            <span>© 2026 Simulation Laboratory</span>
            <div className="h-2 w-[1px] bg-zinc-800" />
            <span>ID: {Math.random().toString(36).substring(7).toUpperCase()}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

