import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getAIHistory, deleteAIHistoryItem } from '../../services/api';
import { History, Search, Trash2, Calendar, FileText, Brain, ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react';
import ConfirmModal from '../../components/common/ConfirmModal';
import toast from 'react-hot-toast';

export default function NegotiationHistoryPage() {
  const [historyItems, setHistoryItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  
  // Modal states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  useEffect(() => {
    fetchHistory();
  }, [filterType]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterType) params.prompt_type = filterType;
      const res = await getAIHistory(params);
      setHistoryItems(res.data);
    } catch (err) {
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const openDeleteModal = (id, e) => {
    e.stopPropagation();
    setItemToDelete(id);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;
    try {
      await deleteAIHistoryItem(itemToDelete);
      setHistoryItems(historyItems.filter(item => item.id !== itemToDelete));
      if (expandedId === itemToDelete) setExpandedId(null);
      toast.success('History entry deleted');
    } catch (err) {
      toast.error('Failed to delete history entry');
    } finally {
      setShowDeleteModal(false);
      setItemToDelete(null);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="p-6 max-w-5xl mx-auto space-y-6 animate-fadeIn"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-950 dark:text-white flex items-center gap-2">
            <History className="h-8 w-8 text-primary" /> Negotiation History
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Browse and download drafts of previous recommendations and correspondence.
          </p>
        </div>

        {/* Filter Selection */}
        <div className="flex items-center gap-2">
          <label className="text-sm font-semibold text-slate-500 dark:text-slate-400">Filter:</label>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="bg-white/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/45 transition text-sm"
          >
            <option value="">All History</option>
            <option value="recommendation">AI Strategies</option>
            <option value="letter">Negotiation Letters</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-40">
          <div className="h-10 w-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
        </div>
      ) : historyItems.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[350px]">
          <History className="h-12 w-12 text-slate-300 dark:text-slate-600 mb-4 animate-pulse" />
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">No history found</h3>
          <p className="text-slate-400 dark:text-slate-500 text-sm mt-1 max-w-sm">
            {filterType ? 'Try clearing your filters' : 'Generate an AI strategy or request letters to build up your history.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {historyItems.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="glass-card rounded-2xl overflow-hidden cursor-pointer border border-slate-200/80 dark:border-slate-850 hover:shadow-md transition-all duration-300"
                onClick={() => handleToggleExpand(item.id)}
              >
                {/* Header Row */}
                <div className="p-5 flex items-center justify-between gap-4 select-none">
                  <div className="flex items-center gap-3">
                    <div className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${
                      item.prompt_type === 'letter' 
                        ? 'bg-blue-500/10 text-blue-500' 
                        : 'bg-emerald-500/10 text-emerald-500'
                    }`}>
                      {item.prompt_type === 'letter' ? <FileText className="h-5.5 w-5.5" /> : <Brain className="h-5.5 w-5.5" />}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 dark:text-white text-base">
                          {item.prompt_type === 'letter' ? 'Negotiation Document' : 'Financial Strategy'}
                        </span>
                        <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
                          item.prompt_type === 'letter' 
                            ? 'bg-blue-500/10 text-blue-500 border border-blue-500/20' 
                            : 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20'
                        }`}>
                          {item.prompt_type}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500 mt-1">
                        <Calendar className="h-3 w-3" />
                        <span>{formatDate(item.created_at)}</span>
                        {item.prompt_text && (
                          <>
                            <span className="mx-1">•</span>
                            <span className="truncate max-w-[200px] sm:max-w-xs">{item.prompt_text}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => openDeleteModal(item.id, e)}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition duration-200"
                      title="Delete entry"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                    {expandedId === item.id ? (
                      <ChevronUp className="h-5 w-5 text-slate-400" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-slate-400" />
                    )}
                  </div>
                </div>

                {/* Expanded content */}
                {expandedId === item.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20 p-5 cursor-default"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="space-y-4">
                      {item.prompt_text && (
                        <div>
                          <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">Prompt Context</h4>
                          <p className="text-sm text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900/60 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80">
                            {item.prompt_text}
                          </p>
                        </div>
                      )}

                      <div>
                        <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">AI Output</h4>
                        {item.prompt_type === 'letter' ? (
                          <pre className="text-sm text-slate-700 dark:text-slate-300 font-mono leading-relaxed whitespace-pre-wrap select-all p-4 bg-white dark:bg-slate-900/80 border border-slate-100 dark:border-slate-800/80 rounded-xl overflow-x-auto max-h-[300px]">
                            {item.ai_response}
                          </pre>
                        ) : (
                          <div className="text-sm text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900/80 border border-slate-100 dark:border-slate-800/80 p-4 rounded-xl max-h-[300px] overflow-y-auto whitespace-pre-line text-left leading-relaxed">
                            {item.ai_response}
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Delete confirmation modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        title="Delete history entry"
        message="Are you sure you want to delete this AI history log? This action is permanent and cannot be undone."
        confirmText="Delete permanently"
        cancelText="Cancel"
        onConfirm={handleDelete}
        onClose={() => setShowDeleteModal(false)}
      />
    </motion.div>
  );
}
