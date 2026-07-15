import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Activity,
  DollarSign,
  BarChart3,
  Shield,
  Heart,
  Percent,
} from 'lucide-react';
import { getFinancialSummary } from '../../services/api';
import StatCard from '../../components/common/StatCard';
import RiskMeter from '../../components/common/RiskMeter';
import ProgressBar from '../../components/common/ProgressBar';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const SkeletonCard = () => (
  <div className="bg-[#1e293b] rounded-2xl p-6 animate-pulse">
    <div className="h-4 bg-slate-700 rounded w-1/3 mb-4" />
    <div className="h-8 bg-slate-700 rounded w-1/2 mb-3" />
    <div className="h-3 bg-slate-700 rounded w-full" />
  </div>
);

const formatCurrency = (value) => {
  if (value === null || value === undefined) return '₹0';
  const num = Number(value);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
};

const getRatioColor = (value) => {
  if (value < 30) return '#10B981';
  if (value < 50) return '#F59E0B';
  return '#EF4444';
};

const getRatioLabel = (value) => {
  if (value < 30) return 'Healthy';
  if (value < 50) return 'Moderate';
  return 'Critical';
};

const getHealthColor = (value) => {
  if (value >= 60) return '#10B981';
  if (value >= 30) return '#F59E0B';
  return '#EF4444';
};

const FinancialAnalysisPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await getFinancialSummary();
        setData(response.data);
      } catch (err) {
        const message =
          err.response?.data?.detail ||
          err.response?.data?.message || 'Failed to load financial analysis';
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen p-6 md:p-8">
        <div className="mb-8">
          <div className="h-8 bg-slate-700 rounded w-64 mb-2 animate-pulse" />
          <div className="h-4 bg-slate-700 rounded w-96 animate-pulse" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <AlertTriangle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-white mb-2">
            Failed to Load Analysis
          </h2>
          <p className="text-slate-400">{error}</p>
        </div>
      </div>
    );
  }

  const dtiRatio = data?.debt_to_income_ratio ?? 0;
  const emiRatio = data?.emi_ratio ?? 0;
  const monthlySurplus = data?.monthly_surplus ?? 0;
  const debtStress = data?.debt_stress_score ?? 0;
  const healthScore = data?.health_score ?? 0;
  const settlementPct = data?.recommended_settlement_percentage ?? 0;

  const dtiPercent = Math.min(dtiRatio * 100, 100);
  const emiPercent = Math.min(emiRatio * 100, 100);

  const insights = [];

  if (debtStress > 60) {
    insights.push({
      type: 'critical',
      icon: <AlertTriangle className="w-6 h-6 text-red-400" />,
      title: 'Critical Debt Stress Level',
      description:
        'Your debt stress score indicates severe financial strain. We strongly recommend seeking immediate debt settlement or professional financial counseling. Consider negotiating with your lenders for reduced settlement amounts.',
      borderColor: 'border-red-500',
      bgColor: 'bg-red-500/5',
    });
  } else if (debtStress >= 30) {
    insights.push({
      type: 'warning',
      icon: <AlertTriangle className="w-6 h-6 text-yellow-400" />,
      title: 'Moderate Debt Concern',
      description:
        'Your debt levels are manageable but require attention. Focus on paying down high-interest loans first and avoid taking on new debt. Consider debt consolidation if your EMIs are spread across many lenders.',
      borderColor: 'border-yellow-500',
      bgColor: 'bg-yellow-500/5',
    });
  } else {
    insights.push({
      type: 'good',
      icon: <CheckCircle className="w-6 h-6 text-emerald-400" />,
      title: 'Good Financial Standing',
      description:
        'Your debt levels are well within healthy limits. Continue maintaining disciplined spending and build an emergency fund if you haven\'t already. Consider investing your surplus for long-term wealth creation.',
      borderColor: 'border-emerald-500',
      bgColor: 'bg-emerald-500/5',
    });
  }

  if (emiPercent > 50) {
    insights.push({
      type: 'warning',
      icon: <Percent className="w-6 h-6 text-orange-400" />,
      title: 'High EMI Burden',
      description:
        'Your EMI payments consume more than 50% of your income. This leaves very little room for savings and emergencies. Consider restructuring your loans or negotiating for lower EMIs.',
      borderColor: 'border-orange-500',
      bgColor: 'bg-orange-500/5',
    });
  } else if (emiPercent > 30) {
    insights.push({
      type: 'info',
      icon: <Activity className="w-6 h-6 text-blue-400" />,
      title: 'Moderate EMI Load',
      description:
        'Your EMI commitments are moderate. Try to keep them below 30% of your income to maintain financial flexibility. Prioritize clearing shorter-tenure loans first.',
      borderColor: 'border-blue-500',
      bgColor: 'bg-blue-500/5',
    });
  } else {
    insights.push({
      type: 'good',
      icon: <CheckCircle className="w-6 h-6 text-emerald-400" />,
      title: 'Healthy EMI Ratio',
      description:
        'Your EMI payments are well within the recommended range. You have good financial headroom for savings and investments.',
      borderColor: 'border-emerald-500',
      bgColor: 'bg-emerald-500/5',
    });
  }

  if (monthlySurplus > 0) {
    insights.push({
      type: 'good',
      icon: <TrendingUp className="w-6 h-6 text-emerald-400" />,
      title: 'Positive Monthly Surplus',
      description: `You have a monthly surplus of ${formatCurrency(monthlySurplus)}. Use this wisely — allocate a portion to an emergency fund, invest for the future, and accelerate debt repayment where possible.`,
      borderColor: 'border-emerald-500',
      bgColor: 'bg-emerald-500/5',
    });
  } else {
    insights.push({
      type: 'critical',
      icon: <TrendingDown className="w-6 h-6 text-red-400" />,
      title: 'Negative Monthly Surplus',
      description:
        'Your expenses and EMIs exceed your income. This is unsustainable and requires immediate action. Review your expenses, consider increasing income sources, or negotiate with lenders for relief.',
      borderColor: 'border-red-500',
      bgColor: 'bg-red-500/5',
    });
  }

  return (
    <motion.div
      className="min-h-screen p-6 md:p-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div className="mb-8" variants={itemVariants}>
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <BarChart3 className="w-8 h-8 text-emerald-400" />
          Financial Analysis
        </h1>
        <p className="text-slate-400 text-lg">
          Comprehensive overview of your financial health and debt profile
        </p>
      </motion.div>

      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10"
        variants={containerVariants}
      >
        {/* Debt-to-Income Ratio */}
        <motion.div
          className="bg-[#1e293b]/80 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 shadow-lg"
          variants={itemVariants}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${getRatioColor(dtiPercent)}20` }}
              >
                <BarChart3
                  className="w-5 h-5"
                  style={{ color: getRatioColor(dtiPercent) }}
                />
              </div>
              <div>
                <p className="text-slate-400 text-sm">Debt-to-Income Ratio</p>
                <p className="text-white text-2xl font-bold">
                  {dtiPercent.toFixed(1)}%
                </p>
              </div>
            </div>
            <span
              className="px-3 py-1 rounded-full text-xs font-medium"
              style={{
                backgroundColor: `${getRatioColor(dtiPercent)}20`,
                color: getRatioColor(dtiPercent),
              }}
            >
              {getRatioLabel(dtiPercent)}
            </span>
          </div>
          <ProgressBar
            value={dtiPercent}
            max={100}
            color={getRatioColor(dtiPercent)}
          />
        </motion.div>

        {/* EMI Ratio */}
        <motion.div
          className="bg-[#1e293b]/80 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 shadow-lg"
          variants={itemVariants}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${getRatioColor(emiPercent)}20` }}
              >
                <Activity
                  className="w-5 h-5"
                  style={{ color: getRatioColor(emiPercent) }}
                />
              </div>
              <div>
                <p className="text-slate-400 text-sm">EMI Ratio</p>
                <p className="text-white text-2xl font-bold">
                  {emiPercent.toFixed(1)}%
                </p>
              </div>
            </div>
            <span
              className="px-3 py-1 rounded-full text-xs font-medium"
              style={{
                backgroundColor: `${getRatioColor(emiPercent)}20`,
                color: getRatioColor(emiPercent),
              }}
            >
              {getRatioLabel(emiPercent)}
            </span>
          </div>
          <ProgressBar
            value={emiPercent}
            max={100}
            color={getRatioColor(emiPercent)}
          />
        </motion.div>

        {/* Monthly Surplus */}
        <motion.div
          className="bg-[#1e293b]/80 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 shadow-lg"
          variants={itemVariants}
        >
          <div className="flex items-center gap-3 mb-2">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                monthlySurplus >= 0 ? 'bg-emerald-500/20' : 'bg-red-500/20'
              }`}
            >
              {monthlySurplus >= 0 ? (
                <TrendingUp className="w-5 h-5 text-emerald-400" />
              ) : (
                <TrendingDown className="w-5 h-5 text-red-400" />
              )}
            </div>
            <div>
              <p className="text-slate-400 text-sm">Monthly Surplus</p>
              <p
                className={`text-2xl font-bold ${
                  monthlySurplus >= 0 ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {formatCurrency(monthlySurplus)}
              </p>
            </div>
          </div>
          <p className="text-slate-500 text-xs mt-3">
            {monthlySurplus >= 0
              ? 'Income exceeds your EMI obligations'
              : 'Your EMI obligations exceed your income'}
          </p>
        </motion.div>

        {/* Debt Stress Level */}
        <motion.div
          className="bg-[#1e293b]/80 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 shadow-lg"
          variants={itemVariants}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-orange-500/20">
              <Shield className="w-5 h-5 text-orange-400" />
            </div>
            <p className="text-slate-400 text-sm">Debt Stress Level</p>
          </div>
          <RiskMeter value={debtStress} />
        </motion.div>

        {/* Financial Health Score */}
        <motion.div
          className="bg-[#1e293b]/80 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 shadow-lg"
          variants={itemVariants}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-cyan-500/20">
              <Heart className="w-5 h-5 text-cyan-400" />
            </div>
            <p className="text-slate-400 text-sm">Financial Health Score</p>
          </div>
          <RiskMeter
            value={healthScore}
            invertColors
          />
        </motion.div>

        {/* Recommended Settlement % */}
        <motion.div
          className="bg-[#1e293b]/80 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 shadow-lg"
          variants={itemVariants}
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-purple-500/20">
              <DollarSign className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <p className="text-slate-400 text-sm">
                Recommended Settlement %
              </p>
              <p className="text-white text-2xl font-bold">
                {settlementPct}%
              </p>
            </div>
          </div>
          <p className="text-slate-500 text-xs mt-3">
            Suggested settlement percentage based on your financial profile
          </p>
        </motion.div>
      </motion.div>

      {/* Insights Section */}
      <motion.div variants={itemVariants}>
        <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
          <Activity className="w-5 h-5 text-emerald-400" />
          Financial Insights & Recommendations
        </h2>
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          variants={containerVariants}
        >
          {insights.map((insight, index) => (
            <motion.div
              key={index}
              className={`${insight.bgColor} backdrop-blur-xl border-l-4 ${insight.borderColor} border border-slate-700/50 rounded-2xl p-6 shadow-lg`}
              variants={itemVariants}
              whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
            >
              <div className="flex items-center gap-3 mb-3">
                {insight.icon}
                <h3 className="text-white font-semibold">{insight.title}</h3>
              </div>
              <p className="text-slate-300 text-sm leading-relaxed">
                {insight.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default FinancialAnalysisPage;
