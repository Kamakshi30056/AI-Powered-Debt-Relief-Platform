import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  AlertTriangle,
  Loader2,
  FileX,
} from 'lucide-react';
import { getLoans, deleteLoan } from '../../services/api';
import ConfirmModal from '../../components/common/ConfirmModal';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.97 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease: 'easeOut' } },
};

const formatCurrency = (value) => {
  if (value === null || value === undefined) return '₹0';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);
};

const STATUS_OPTIONS = ['all', 'active', 'settled', 'defaulted', 'restructured'];
const TYPE_OPTIONS = ['all', 'personal', 'home', 'auto', 'education', 'credit_card', 'business', 'medical', 'other'];

const statusColors = {
  active: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  settled: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  defaulted: 'bg-red-500/20 text-red-400 border-red-500/30',
  restructured: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
};

const typeColors = {
  personal: 'bg-violet-500/20 text-violet-400',
  home: 'bg-blue-500/20 text-blue-400',
  auto: 'bg-cyan-500/20 text-cyan-400',
  education: 'bg-emerald-500/20 text-emerald-400',
  credit_card: 'bg-orange-500/20 text-orange-400',
  business: 'bg-indigo-500/20 text-indigo-400',
  medical: 'bg-pink-500/20 text-pink-400',
  other: 'bg-slate-500/20 text-slate-400',
};

const priorityDots = {
  high: 'bg-red-500',
  medium: 'bg-yellow-500',
  low: 'bg-emerald-500',
};

const capitalize = (str) => {
  if (!str) return '';
  return str.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
};

const SkeletonCard = () => (
  <div className="bg-slate-800/60 backdrop-blur border border-slate-700/50 rounded-2xl p-5 animate-pulse">
    <div className="flex items-center justify-between mb-4">
      <div className="h-5 bg-slate-700 rounded w-32" />
      <div className="h-5 bg-slate-700 rounded w-16" />
    </div>
    <div className="h-3 bg-slate-700 rounded w-24 mb-4" />
    <div className="space-y-3">
      <div className="h-4 bg-slate-700 rounded w-full" />
      <div className="h-4 bg-slate-700 rounded w-3/4" />
      <div className="h-4 bg-slate-700 rounded w-1/2" />
    </div>
    <div className="flex gap-2 mt-4">
      <div className="h-8 bg-slate-700 rounded w-16" />
      <div className="h-8 bg-slate-700 rounded w-16" />
    </div>
  </div>
);

const LoansPage = () => {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [deleteModal, setDeleteModal] = useState({ open: false, id: null, name: '' });
  const [deleting, setDeleting] = useState(false);

  const fetchLoans = async () => {
    setLoading(true);
    try {
      const res = await getLoans();
      setLoans(res.data?.loans || res.data || res || []);
    } catch (err) {
      toast.error('Failed to fetch loans');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  const filteredLoans = useMemo(() => {
    let result = Array.isArray(loans) ? loans : [];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (l) =>
          (l.loan_name || '').toLowerCase().includes(q) ||
          (l.lender_name || '').toLowerCase().includes(q)
      );
    }

    if (statusFilter !== 'all') {
      result = result.filter((l) => (l.status || '').toLowerCase() === statusFilter);
    }

    if (typeFilter !== 'all') {
      result = result.filter((l) => (l.loan_type || '').toLowerCase() === typeFilter);
    }

    return result;
  }, [loans, search, statusFilter, typeFilter]);

  const handleDelete = async () => {
    if (!deleteModal.id) return;
    setDeleting(true);
    try {
      await deleteLoan(deleteModal.id);
      toast.success('Loan deleted successfully');
      setDeleteModal({ open: false, id: null, name: '' });
      fetchLoans();
    } catch (err) {
      toast.error('Failed to delete loan');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <motion.h1
          className="text-2xl md:text-3xl font-bold text-white"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          Loan Management
        </motion.h1>
        <Link
          to="/loans/add"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 w-fit"
        >
          <Plus className="w-5 h-5" />
          Add Loan
        </Link>
      </div>

      {/* Search & Filters */}
      <div className="space-y-4">
        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search loans..."
            className="w-full pl-11 pr-4 py-3 bg-slate-800/60 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200"
          />
        </div>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {STATUS_OPTIONS.map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 border ${
                statusFilter === status
                  ? 'bg-emerald-500 text-white border-emerald-500 shadow-md shadow-emerald-500/20'
                  : 'bg-slate-700/60 text-slate-300 border-slate-600 hover:bg-slate-700 hover:text-white'
              }`}
            >
              {capitalize(status)}
            </button>
          ))}
        </div>

        {/* Type Dropdown */}
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-4 py-2.5 bg-slate-800/60 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 cursor-pointer"
        >
          {TYPE_OPTIONS.map((t) => (
            <option key={t} value={t} className="bg-slate-800 text-white">
              {capitalize(t === 'all' ? 'All Types' : t)}
            </option>
          ))}
        </select>
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : filteredLoans.length === 0 ? (
        /* Empty State */
        <motion.div
          className="flex flex-col items-center justify-center py-20 text-center"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="w-20 h-20 rounded-2xl bg-slate-800/60 border border-slate-700/50 flex items-center justify-center mb-6">
            <FileX className="w-10 h-10 text-slate-500" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">No loans found</h3>
          <p className="text-slate-400 mb-6 max-w-sm">
            {search || statusFilter !== 'all' || typeFilter !== 'all'
              ? 'Try adjusting your filters or search terms.'
              : "You haven't added any loans yet. Start tracking your debts for better financial insights."}
          </p>
          <Link
            to="/loans/add"
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-emerald-500/20"
          >
            <Plus className="w-5 h-5" />
            Add Your First Loan
          </Link>
        </motion.div>
      ) : (
        /* Loans Grid */
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <AnimatePresence mode="popLayout">
            {filteredLoans.map((loan) => {
              const loanStatus = (loan.status || 'active').toLowerCase();
              const loanType = (loan.loan_type || 'other').toLowerCase();
              const priority = (loan.priority || 'low').toLowerCase();

              return (
                <motion.div
                  key={loan._id || loan.id}
                  variants={itemVariants}
                  layout
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-slate-800/60 backdrop-blur border border-slate-700/50 rounded-2xl p-5 hover:border-slate-600/50 transition-all duration-300 group"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <h3 className="text-lg font-semibold text-white truncate">
                          {loan.loan_name}
                        </h3>
                        {/* Priority Dot */}
                        <span
                          className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                            priorityDots[priority] || priorityDots.low
                          }`}
                          title={`${capitalize(priority)} Priority`}
                        />
                      </div>
                      <p className="text-sm text-slate-400 truncate">{loan.lender_name}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${typeColors[loanType] || typeColors.other}`}>
                        {capitalize(loanType)}
                      </span>
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${statusColors[loanStatus] || statusColors.active}`}>
                        {capitalize(loanStatus)}
                      </span>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="space-y-2.5 mt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-400">Outstanding</span>
                      <span className="text-sm font-semibold text-white">
                        {formatCurrency(loan.outstanding_amount)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-400">Interest Rate</span>
                      <span className="text-sm font-semibold text-white">
                        {loan.interest_rate ?? 0}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-400">EMI Amount</span>
                      <span className="text-sm font-semibold text-white">
                        {formatCurrency(loan.emi_amount)}
                      </span>
                    </div>
                    {loan.due_date && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-400">Due Date</span>
                        <span className="text-sm font-medium text-white">
                          {new Date(loan.due_date).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                    )}
                    {loan.overdue_months > 0 && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-slate-400">Overdue</span>
                        <span className="text-sm font-semibold text-red-400 flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          {loan.overdue_months} month{loan.overdue_months > 1 ? 's' : ''}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 mt-5 pt-4 border-t border-slate-700/50">
                    <Link
                      to={`/loans/edit/${loan._id || loan.id}`}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-slate-300 hover:text-white bg-slate-700/50 hover:bg-slate-700 transition-all duration-200"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </Link>
                    <button
                      onClick={() =>
                        setDeleteModal({
                          open: true,
                          id: loan._id || loan.id,
                          name: loan.loan_name,
                        })
                      }
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 transition-all duration-200"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Delete Confirm Modal */}
      <ConfirmModal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, id: null, name: '' })}
        onConfirm={handleDelete}
        title="Delete Loan"
        message={`Are you sure you want to delete "${deleteModal.name}"? This action cannot be undone.`}
        confirmText={deleting ? 'Deleting...' : 'Delete'}
        loading={deleting}
        variant="danger"
      />
    </div>
  );
};

export default LoansPage;
