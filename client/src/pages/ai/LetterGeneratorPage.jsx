import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getLoans, generateLetter } from '../../services/api';
import { FileText, Copy, Download, RefreshCw, Send, AlertCircle, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function LetterGeneratorPage() {
  const [loans, setLoans] = useState([]);
  const [selectedLoanId, setSelectedLoanId] = useState('');
  const [letterType, setLetterType] = useState('settlement');
  const [context, setContext] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatedLetter, setGeneratedLetter] = useState('');
  const [historyId, setHistoryId] = useState(null);

  useEffect(() => {
    fetchLoans();
  }, []);

  const fetchLoans = async () => {
    try {
      const res = await getLoans({ status: 'active' });
      setLoans(res.data);
      if (res.data.length > 0) {
        setSelectedLoanId(res.data[0].id.toString());
      }
    } catch (err) {
      toast.error('Failed to load active loans');
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!selectedLoanId) {
      toast.error('Please select a loan');
      return;
    }
    setLoading(true);
    setGeneratedLetter('');
    try {
      const payload = {
        loan_id: parseInt(selectedLoanId),
        letter_type: letterType,
        additional_context: context.trim() || null
      };
      const res = await generateLetter(payload);
      setGeneratedLetter(res.data.letter);
      setHistoryId(res.data.history_id);
      toast.success('Negotiation letter generated!');
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.detail || 'Failed to generate negotiation letter. Please try again.';
      toast.error(errMsg);
      if (err.response?.status === 400 && errMsg.includes('Gemini API key')) {
        setGeneratedLetter(`[Error: Gemini API Key Not Configured]\n\n${errMsg}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!generatedLetter) return;
    navigator.clipboard.writeText(generatedLetter);
    toast.success('Letter copied to clipboard!');
  };

  const downloadTextFile = () => {
    if (!generatedLetter) return;
    const element = document.createElement('a');
    const file = new Blob([generatedLetter], { type: 'text/plain;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    const targetLoan = loans.find(l => l.id.toString() === selectedLoanId);
    const loanName = targetLoan ? targetLoan.loan_name.replace(/\s+/g, '_') : 'Loan';
    element.download = `${letterType}_letter_${loanName}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast.success('Letter download started!');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="p-6 max-w-5xl mx-auto space-y-6"
    >
      <div>
        <h1 className="text-3xl font-black tracking-tight text-slate-950 dark:text-white flex items-center gap-2">
          <FileText className="h-8 w-8 text-primary" /> AI Negotiation Letter Generator
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Draft legal, professional correspondence ready to be printed and sent to your lenders.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Settings Form */}
        <div className="lg:col-span-1">
          <form onSubmit={handleGenerate} className="glass-card rounded-2xl p-6 space-y-5">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-1.5">
              <Sparkles className="h-4.5 w-4.5 text-primary" /> Configuration
            </h2>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Select Target Loan
              </label>
              <select
                value={selectedLoanId}
                onChange={(e) => setSelectedLoanId(e.target.value)}
                required
                className="w-full bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/45 focus:border-primary transition"
              >
                <option value="" disabled>Select a loan</option>
                {loans.map((loan) => (
                  <option key={loan.id} value={loan.id}>
                    {loan.loan_name} (₹{loan.outstanding_amount.toLocaleString()})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Letter Type
              </label>
              <select
                value={letterType}
                onChange={(e) => setLetterType(e.target.value)}
                className="w-full bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/45 focus:border-primary transition"
              >
                <option value="settlement">One-Time Settlement Proposal</option>
                <option value="hardship">Hardship Forbearance Request</option>
                <option value="restructure">Loan Restructuring Request</option>
                <option value="dispute">Debt Dispute / Charge Dispute</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
                Additional Context / Justifications
              </label>
              <textarea
                value={context}
                onChange={(e) => setContext(e.target.value)}
                rows={5}
                placeholder="Detail why you are writing this (e.g. medical costs, sudden income loss, offering exactly 50% settlement amount, etc.)"
                className="w-full bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/45 focus:border-primary transition resize-none text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading || loans.length === 0}
              className="w-full gradient-primary hover:opacity-95 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <RefreshCw className="h-5 w-5 animate-spin" />
                  Drafting Letter...
                </>
              ) : (
                <>
                  <Send className="h-5 w-5" />
                  Generate AI Draft
                </>
              )}
            </button>
          </form>
        </div>

        {/* Letter Output Panel */}
        <div className="lg:col-span-2">
          <div className="glass-card rounded-2xl p-6 min-h-[500px] flex flex-col">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Generated Document
              </h2>
              {generatedLetter && !generatedLetter.includes('API Key Not Configured') && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={copyToClipboard}
                    className="p-2 text-slate-500 hover:text-primary dark:text-slate-400 dark:hover:text-primary transition rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                    title="Copy to Clipboard"
                  >
                    <Copy className="h-5 w-5" />
                  </button>
                  <button
                    onClick={downloadTextFile}
                    className="p-2 text-slate-500 hover:text-primary dark:text-slate-400 dark:hover:text-primary transition rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                    title="Download Text File"
                  >
                    <Download className="h-5 w-5" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex-1 mt-4">
              {loading ? (
                <div className="h-full flex flex-col items-center justify-center space-y-4 py-20">
                  <div className="relative">
                    <div className="h-16 w-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin"></div>
                    <FileText className="h-8 w-8 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                  </div>
                  <div className="text-center">
                    <p className="text-slate-800 dark:text-white font-bold">Drafting formal legal letter...</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-sm px-4">
                      Referencing RBI guidelines and professional templates to format the draft correctly.
                    </p>
                  </div>
                </div>
              ) : generatedLetter ? (
                generatedLetter.includes('API Key Not Configured') ? (
                  <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 space-y-4">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="h-6 w-6 shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-amber-300">Gemini API Key Required</h3>
                        <p className="text-sm mt-1">
                          We could not generate the letter because a Gemini API Key is required. Please set it in Settings.
                        </p>
                      </div>
                    </div>
                    <div className="pt-2">
                      <Link
                        to="/settings"
                        className="inline-flex items-center gap-1 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-xs transition"
                      >
                        Configure API Key
                      </Link>
                    </div>
                  </div>
                ) : (
                  <pre className="text-slate-700 dark:text-slate-300 font-mono text-sm leading-relaxed whitespace-pre-wrap select-all p-4 bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800 rounded-xl overflow-y-auto max-h-[500px]">
                    {generatedLetter}
                  </pre>
                )
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center py-20">
                  <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-4">
                    <FileText className="h-8 w-8" />
                  </div>
                  <h3 className="text-slate-800 dark:text-white font-bold text-lg">No Letter Generated</h3>
                  <p className="text-sm text-slate-400 dark:text-slate-500 max-w-md mt-2 px-6">
                    Set up your options on the left and click "Generate AI Draft" to create a ready-to-use negotiation document.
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
