import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getLoans, getRecommendations } from '../../services/api';
import { Brain, AlertCircle, FileText, ChevronRight, RefreshCw, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function AIRecommendationsPage() {
  const [loans, setLoans] = useState([]);
  const [selectedLoanId, setSelectedLoanId] = useState('');
  const [context, setContext] = useState('');
  const [loading, setLoading] = useState(false);
  const [recommendation, setRecommendation] = useState('');
  const [historyId, setHistoryId] = useState(null);

  useEffect(() => {
    fetchLoans();
  }, []);

  const fetchLoans = async () => {
    try {
      const res = await getLoans({ status: 'active' });
      setLoans(res.data);
    } catch (err) {
      toast.error('Failed to load loans');
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setRecommendation('');
    try {
      const payload = {
        loan_id: selectedLoanId ? parseInt(selectedLoanId) : null,
        context: context.trim() || null
      };
      const res = await getRecommendations(payload);
      setRecommendation(res.data.recommendation);
      setHistoryId(res.data.history_id);
      toast.success('Recommendations generated successfully!');
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.detail || 'Failed to generate recommendations. Please try again.';
      toast.error(errMsg);
      // Show details in UI if it's the missing key error
      if (err.response?.status === 400 && errMsg.includes('Gemini API key')) {
        setRecommendation(`### Error: API Key Missing\n\n${errMsg}`);
      }
    } finally {
      setLoading(false);
    }
  };

  // Simple Markdown Parser Helper to render formatted advice
  const renderFormattedText = (text) => {
    if (!text) return null;
    return text.split('\n').map((line, idx) => {
      // Headers
      if (line.startsWith('### ')) {
        return <h4 key={idx} className="text-lg font-semibold text-slate-800 dark:text-emerald-400 mt-4 mb-2">{line.replace('### ', '')}</h4>;
      }
      if (line.startsWith('## ')) {
        return <h3 key={idx} className="text-xl font-bold text-slate-900 dark:text-emerald-400 mt-6 mb-3 border-b border-slate-100 dark:border-slate-800 pb-2">{line.replace('## ', '')}</h3>;
      }
      if (line.startsWith('# ')) {
        return <h2 key={idx} className="text-2xl font-black text-slate-900 dark:text-emerald-400 mt-8 mb-4">{line.replace('# ', '')}</h2>;
      }
      // Bullet points
      if (line.startsWith('- ') || line.startsWith('* ')) {
        return <li key={idx} className="ml-6 list-disc text-slate-600 dark:text-slate-300 my-1">{line.substring(2)}</li>;
      }
      // Bold highlights
      if (line.includes('**')) {
        const parts = line.split('**');
        return (
          <p key={idx} className="text-slate-600 dark:text-slate-300 my-2 leading-relaxed">
            {parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="text-slate-900 dark:text-white font-semibold">{part}</strong> : part)}
          </p>
        );
      }
      if (line.trim() === '') return <div key={idx} className="h-2" />;
      return <p key={idx} className="text-slate-600 dark:text-slate-300 my-2 leading-relaxed">{line}</p>;
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="p-6 max-w-5xl mx-auto space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-950 dark:text-white flex items-center gap-2">
            <Brain className="h-8 w-8 text-primary" /> AI Financial Recovery Advice
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Leverage Google Gemini to generate custom debt reduction strategies, negotiation strategies, and repayment plans.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Input Form */}
        <div className="lg:col-span-1">
          <form onSubmit={handleGenerate} className="glass-card rounded-2xl p-6 space-y-5">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
              Request Configuration
            </h2>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Target Loan (Optional)
              </label>
              <select
                value={selectedLoanId}
                onChange={(e) => setSelectedLoanId(e.target.value)}
                className="w-full bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/45 focus:border-primary transition"
              >
                <option value="">Analyze All Loans</option>
                {loans.map((loan) => (
                  <option key={loan.id} value={loan.id}>
                    {loan.loan_name} (₹{loan.outstanding_amount.toLocaleString()})
                  </option>
                ))}
              </select>
              <p className="text-xs text-slate-400 dark:text-slate-500">
                Select a specific loan to get hyper-focused settlement offers, or analyze your entire portfolio at once.
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Additional Context / Financial Hardships
              </label>
              <textarea
                value={context}
                onChange={(e) => setContext(e.target.value)}
                rows={6}
                placeholder="Mention any specific hardships like job loss, medical emergencies, reduction in salary, dependants, or list any other debts/expenses."
                className="w-full bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/45 focus:border-primary transition resize-none text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full gradient-primary hover:opacity-95 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <RefreshCw className="h-5 w-5 animate-spin" />
                  Generating Strategy...
                </>
              ) : (
                <>
                  <Send className="h-5 w-5" />
                  Generate Recovery Strategy
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Advice Output Panel */}
        <div className="lg:col-span-2">
          <div className="glass-card rounded-2xl p-6 min-h-[500px] flex flex-col">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center justify-between">
              <span>AI Recovery Strategy</span>
              {historyId && (
                <Link
                  to="/history"
                  className="text-xs text-primary hover:text-primary-light flex items-center gap-1 font-semibold"
                >
                  View History <ChevronRight className="h-3 w-3" />
                </Link>
              )}
            </h2>

            <div className="flex-1 mt-4 overflow-y-auto max-h-[600px] pr-2">
              {loading ? (
                <div className="h-full flex flex-col items-center justify-center space-y-4 py-20">
                  <div className="relative">
                    <div className="h-16 w-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin"></div>
                    <Brain className="h-8 w-8 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                  </div>
                  <div className="text-center">
                    <p className="text-slate-800 dark:text-white font-bold">Consulting FinRecovery AI Agent...</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-sm px-4">
                      Analyzing your outstanding debt, EMI weights, and risk indicators to generate a personalized recovery roadmap.
                    </p>
                  </div>
                </div>
              ) : recommendation ? (
                <div className="space-y-3 prose dark:prose-invert max-w-none text-left">
                  {recommendation.includes('API Key Missing') ? (
                    <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 space-y-4">
                      <div className="flex items-start gap-3">
                        <AlertCircle className="h-6 w-6 shrink-0 mt-0.5" />
                        <div>
                          <h3 className="font-bold text-slate-900 dark:text-amber-300">Gemini API Key Required</h3>
                          <p className="text-sm mt-1">
                            A Gemini API Key is required to call Google's generative models and receive personalized financial assistance.
                          </p>
                        </div>
                      </div>
                      <div className="pt-2">
                        <Link
                          to="/settings"
                          className="inline-flex items-center gap-1 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-xs transition"
                        >
                          Configure API Key in Settings
                        </Link>
                      </div>
                    </div>
                  ) : (
                    renderFormattedText(recommendation)
                  )}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center py-20">
                  <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-4">
                    <Brain className="h-8 w-8" />
                  </div>
                  <h3 className="text-slate-800 dark:text-white font-bold text-lg">No Analysis Generated Yet</h3>
                  <p className="text-sm text-slate-400 dark:text-slate-500 max-w-md mt-2 px-6">
                    Configure your options on the left and click "Generate Recovery Strategy" to receive a tailored, detailed roadmap designed to tackle your specific debt situation.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
