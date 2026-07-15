import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Loader2, Save, ArrowLeft, PlusCircle } from 'lucide-react';
import { getLoan, createLoan, updateLoan } from '../../services/api';

const LOAN_TYPES = [
  { value: 'personal', label: 'Personal Loan' },
  { value: 'home', label: 'Home Loan' },
  { value: 'auto', label: 'Auto Loan' },
  { value: 'education', label: 'Education Loan' },
  { value: 'credit_card', label: 'Credit Card Debt' },
  { value: 'business', label: 'Business Loan' },
  { value: 'medical', label: 'Medical Loan' },
  { value: 'other', label: 'Other' },
];

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'settled', label: 'Settled' },
  { value: 'defaulted', label: 'Defaulted' },
  { value: 'restructured', label: 'Restructured' },
];

const PRIORITY_OPTIONS = [
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
};

const initialFormState = {
  loan_name: '',
  lender_name: '',
  loan_type: 'personal',
  outstanding_amount: '',
  original_amount: '',
  interest_rate: '',
  emi_amount: '',
  due_date: '',
  overdue_months: '',
  status: 'active',
  priority: 'medium',
  notes: '',
};

const LoanFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [formData, setFormData] = useState(initialFormState);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    if (isEditMode) {
      const fetchLoan = async () => {
        setFetching(true);
        try {
          const res = await getLoan(id);
          const loan = res.data?.loan || res.data || res;

          const dueDateFormatted = loan.due_date
            ? new Date(loan.due_date).toISOString().split('T')[0]
            : '';

          setFormData({
            loan_name: loan.loan_name || '',
            lender_name: loan.lender_name || '',
            loan_type: loan.loan_type || 'personal',
            outstanding_amount: loan.outstanding_amount ?? '',
            original_amount: loan.original_amount ?? '',
            interest_rate: loan.interest_rate ?? '',
            emi_amount: loan.emi_amount ?? '',
            due_date: dueDateFormatted,
            overdue_months: loan.overdue_months ?? '',
            status: loan.status || 'active',
            priority: loan.priority || 'medium',
            notes: loan.notes || '',
          });
        } catch (err) {
          toast.error('Failed to load loan data');
          navigate('/loans');
        } finally {
          setFetching(false);
        }
      };
      fetchLoan();
    }
  }, [id, isEditMode, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    if (!formData.loan_name.trim()) {
      toast.error('Loan name is required');
      return false;
    }
    if (!formData.lender_name.trim()) {
      toast.error('Lender name is required');
      return false;
    }
    const outstanding = parseFloat(formData.outstanding_amount);
    if (!formData.outstanding_amount || isNaN(outstanding) || outstanding <= 0) {
      toast.error('Outstanding amount must be greater than 0');
      return false;
    }
    const interest = parseFloat(formData.interest_rate);
    if (formData.interest_rate !== '' && (isNaN(interest) || interest < 0)) {
      toast.error('Interest rate must be 0 or greater');
      return false;
    }
    const emi = parseFloat(formData.emi_amount);
    if (formData.emi_amount !== '' && (isNaN(emi) || emi < 0)) {
      toast.error('EMI amount must be 0 or greater');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      ...formData,
      outstanding_amount: parseFloat(formData.outstanding_amount) || 0,
      original_amount: parseFloat(formData.original_amount) || 0,
      interest_rate: parseFloat(formData.interest_rate) || 0,
      emi_amount: parseFloat(formData.emi_amount) || 0,
      overdue_months: parseInt(formData.overdue_months, 10) || 0,
    };

    setLoading(true);
    try {
      if (isEditMode) {
        await updateLoan(id, payload);
        toast.success('Loan updated successfully');
      } else {
        await createLoan(payload);
        toast.success('Loan created successfully');
      }
      navigate('/loans');
    } catch (err) {
      const message =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        `Failed to ${isEditMode ? 'update' : 'create'} loan`;
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full px-4 py-3 bg-slate-800/60 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200';

  const selectClass =
    'w-full px-4 py-3 bg-slate-800/60 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 cursor-pointer appearance-none';

  if (fetching) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
          <p className="text-slate-400">Loading loan data...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className="p-6 max-w-4xl mx-auto"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link
          to="/loans"
          className="flex items-center justify-center w-10 h-10 rounded-xl bg-slate-800/60 border border-slate-700 text-slate-400 hover:text-white hover:bg-slate-700 transition-all duration-200"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">
            {isEditMode ? 'Edit Loan' : 'Add New Loan'}
          </h1>
          <p className="text-slate-400 mt-1">
            {isEditMode
              ? 'Update the details of your loan'
              : 'Fill in the details to add a new loan'}
          </p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-slate-800/60 backdrop-blur border border-slate-700/50 rounded-2xl p-6 md:p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Loan Name */}
            <div>
              <label htmlFor="loan_name" className="block text-sm font-medium text-slate-300 mb-2">
                Loan Name <span className="text-red-400">*</span>
              </label>
              <input
                id="loan_name"
                name="loan_name"
                type="text"
                required
                value={formData.loan_name}
                onChange={handleChange}
                placeholder="e.g., Home Renovation Loan"
                className={inputClass}
              />
            </div>

            {/* Lender Name */}
            <div>
              <label htmlFor="lender_name" className="block text-sm font-medium text-slate-300 mb-2">
                Lender Name <span className="text-red-400">*</span>
              </label>
              <input
                id="lender_name"
                name="lender_name"
                type="text"
                required
                value={formData.lender_name}
                onChange={handleChange}
                placeholder="e.g., HDFC Bank"
                className={inputClass}
              />
            </div>

            {/* Loan Type */}
            <div>
              <label htmlFor="loan_type" className="block text-sm font-medium text-slate-300 mb-2">
                Loan Type
              </label>
              <select
                id="loan_type"
                name="loan_type"
                value={formData.loan_type}
                onChange={handleChange}
                className={selectClass}
              >
                {LOAN_TYPES.map((t) => (
                  <option key={t.value} value={t.value} className="bg-slate-800">
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Status */}
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-slate-300 mb-2">
                Status
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                className={selectClass}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value} className="bg-slate-800">
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Outstanding Amount */}
            <div>
              <label htmlFor="outstanding_amount" className="block text-sm font-medium text-slate-300 mb-2">
                Outstanding Amount <span className="text-red-400">*</span>
              </label>
              <input
                id="outstanding_amount"
                name="outstanding_amount"
                type="number"
                required
                min="0"
                step="any"
                value={formData.outstanding_amount}
                onChange={handleChange}
                placeholder="0.00"
                className={inputClass}
              />
            </div>

            {/* Original Amount */}
            <div>
              <label htmlFor="original_amount" className="block text-sm font-medium text-slate-300 mb-2">
                Original Amount
              </label>
              <input
                id="original_amount"
                name="original_amount"
                type="number"
                min="0"
                step="any"
                value={formData.original_amount}
                onChange={handleChange}
                placeholder="0.00"
                className={inputClass}
              />
            </div>

            {/* Interest Rate */}
            <div>
              <label htmlFor="interest_rate" className="block text-sm font-medium text-slate-300 mb-2">
                Interest Rate (%)
              </label>
              <input
                id="interest_rate"
                name="interest_rate"
                type="number"
                min="0"
                step="any"
                value={formData.interest_rate}
                onChange={handleChange}
                placeholder="0.00"
                className={inputClass}
              />
            </div>

            {/* EMI Amount */}
            <div>
              <label htmlFor="emi_amount" className="block text-sm font-medium text-slate-300 mb-2">
                EMI Amount
              </label>
              <input
                id="emi_amount"
                name="emi_amount"
                type="number"
                min="0"
                step="any"
                value={formData.emi_amount}
                onChange={handleChange}
                placeholder="0.00"
                className={inputClass}
              />
            </div>

            {/* Due Date */}
            <div>
              <label htmlFor="due_date" className="block text-sm font-medium text-slate-300 mb-2">
                Due Date
              </label>
              <input
                id="due_date"
                name="due_date"
                type="date"
                value={formData.due_date}
                onChange={handleChange}
                className={`${inputClass} [color-scheme:dark]`}
              />
            </div>

            {/* Overdue Months */}
            <div>
              <label htmlFor="overdue_months" className="block text-sm font-medium text-slate-300 mb-2">
                Overdue Months
              </label>
              <input
                id="overdue_months"
                name="overdue_months"
                type="number"
                min="0"
                step="1"
                value={formData.overdue_months}
                onChange={handleChange}
                placeholder="0"
                className={inputClass}
              />
            </div>

            {/* Priority */}
            <div>
              <label htmlFor="priority" className="block text-sm font-medium text-slate-300 mb-2">
                Priority
              </label>
              <select
                id="priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className={selectClass}
              >
                {PRIORITY_OPTIONS.map((p) => (
                  <option key={p.value} value={p.value} className="bg-slate-800">
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Notes (full width) */}
            <div className="md:col-span-2">
              <label htmlFor="notes" className="block text-sm font-medium text-slate-300 mb-2">
                Notes
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={4}
                value={formData.notes}
                onChange={handleChange}
                placeholder="Any additional notes about this loan..."
                className={`${inputClass} resize-none`}
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 justify-end">
          <Link
            to="/loans"
            className="px-6 py-3 rounded-xl font-semibold text-slate-300 bg-slate-800/60 border border-slate-700 hover:bg-slate-700 hover:text-white transition-all duration-200"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-500/50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                {isEditMode ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              <>
                {isEditMode ? <Save className="w-5 h-5" /> : <PlusCircle className="w-5 h-5" />}
                {isEditMode ? 'Update Loan' : 'Add Loan'}
              </>
            )}
          </button>
        </div>
      </form>
    </motion.div>
  );
};

export default LoanFormPage;
