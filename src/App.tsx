/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2, Send, AlertCircle, Zap, Terminal } from 'lucide-react';

interface Outcome {
  percentage: number;
  description: string;
}

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [outcomes, setOutcomes] = useState<Outcome[]>([]);
  const [error, setError] = useState<string | null>(null);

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
        throw new Error('Failed to connect to the simulation engine. Please ensure the backend is running.');
      }

      const data = await response.json();
      setOutcomes(data.outcomes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred during simulation.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFDFB] text-[#1A1A1A] font-sans selection:bg-black selection:text-white">
      {/* Header */}
      <header className="border-b border-[#E5E5E1] py-8 mb-12">
        <div className="max-w-2xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-black rounded-lg flex items-center justify-center text-white">
              <Zap size={20} fill="currentColor" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight uppercase">AI Scenario Simulator</h1>
              <p className="text-xs text-[#8E8E8A] font-mono tracking-widest uppercase">Version 1.0.4 // Probabilistic Analysis</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-[10px] font-mono text-[#8E8E8A] bg-[#F5F5F2] px-3 py-1 rounded-full border border-[#E5E5E1]">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            SYSTEM_ACTIVE
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 pb-24">
        {/* Input Section */}
        <section className="space-y-6 mb-16">
          <div className="relative group">
            <div className="absolute -top-3 left-4 bg-[#FDFDFB] px-2 text-[10px] font-mono text-[#8E8E8A] z-10 transition-colors group-focus-within:text-black">
              SITUATION_INPUT
            </div>
            <textarea
              id="situation-input"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe a situation to simulate..."
              className="w-full min-h-[160px] p-6 bg-white border border-[#E5E5E1] rounded-2xl focus:outline-none focus:ring-2 focus:ring-black/5 focus:border-black transition-all resize-none leading-relaxed"
            />
            <div className="absolute bottom-4 right-4 flex items-center gap-4">
              <button
                id="simulate-button"
                onClick={handleSimulate}
                disabled={loading || !prompt.trim()}
                className="flex items-center gap-2 px-6 py-2.5 bg-black text-white rounded-full font-medium transition-all hover:bg-neutral-800 disabled:opacity-30 disabled:cursor-not-allowed group"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    <span>Thinking...</span>
                  </>
                ) : (
                  <>
                    <span>Simulate</span>
                    <Send size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Dynamic Content */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              id="error-message"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="p-6 bg-red-50 border border-red-100 rounded-2xl flex gap-4 text-red-900"
            >
              <AlertCircle className="shrink-0" />
              <div>
                <p className="font-semibold text-sm">Simulation Error</p>
                <p className="text-sm opacity-80 mt-1">{error}</p>
              </div>
            </motion.div>
          )}

          {outcomes.length > 0 && !loading && (
            <motion.div
              id="outcomes-list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between mb-6 px-1">
                <h2 className="text-xs font-mono font-bold tracking-widest text-[#8E8E8A] uppercase">Probable Outcomes</h2>
                <span className="text-[10px] text-[#8E8E8A] font-mono uppercase">Sorted by likelihood</span>
              </div>
              {outcomes.map((outcome, index) => (
                <motion.div
                  key={index}
                  id={`outcome-card-${index}`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="group relative bg-white border border-[#E5E5E1] p-8 rounded-2xl hover:border-black transition-colors"
                >
                  <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                    <div className="flex-1 space-y-2">
                       <p className="text-lg leading-relaxed text-black font-medium">
                        {outcome.description}
                      </p>
                    </div>
                    <div className="flex flex-col items-end shrink-0">
                      <span className="text-5xl font-mono font-light tracking-tighter text-black">
                        {outcome.percentage}<span className="text-2xl ml-0.5 opacity-30">%</span>
                      </span>
                    </div>
                  </div>
                  
                  {/* Subtle progress bar at bottom of card */}
                  <div className="absolute inset-x-0 bottom-0 h-1 bg-[#F5F5F2] rounded-b-2xl overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${outcome.percentage}%` }}
                      transition={{ duration: 1, delay: 0.5 + index * 0.1 }}
                      className="h-full bg-black opacity-10"
                    />
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}

          {loading && outcomes.length === 0 && (
            <motion.div
              id="loading-skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-2 mb-6 px-1 text-[#8E8E8A]">
                <Terminal size={14} />
                <span className="text-[10px] font-mono animate-pulse uppercase">Analysing temporal variables...</span>
              </div>
              {[1, 2].map((i) => (
                <div key={i} className="bg-[#F5F5F2] border border-[#E5E5E1] p-8 rounded-2xl animate-pulse">
                  <div className="h-4 bg-[#E5E5E1] rounded-full w-3/4 mb-4" />
                  <div className="h-4 bg-[#E5E5E1] rounded-full w-1/2" />
                </div>
              ))}
            </motion.div>
          )}

          {!loading && outcomes.length === 0 && !error && (
            <motion.div
              id="initial-state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <div className="w-16 h-16 bg-[#F5F5F2] rounded-full flex items-center justify-center mx-auto mb-6 text-[#8E8E8A]">
                <Terminal size={24} />
              </div>
              <h3 className="text-lg font-medium text-[#1A1A1A]">Ready for Simulation</h3>
              <p className="text-[#8E8E8A] mt-2 max-w-sm mx-auto text-sm">
                Enter a scenario above to see AI-generated probabilistic outcomes for your situation.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer Decoration */}
      <footer className="fixed bottom-0 left-0 right-0 py-4 px-6 border-t border-[#E5E5E1] bg-white/80 backdrop-blur-md">
        <div className="max-w-2xl mx-auto flex justify-between items-center text-[9px] font-mono text-[#8E8E8A] uppercase tracking-widest">
          <span>Simulation Engine // Connected</span>
          <span>© 2026 AI-S1M.sys</span>
        </div>
      </footer>
    </div>
  );
}

