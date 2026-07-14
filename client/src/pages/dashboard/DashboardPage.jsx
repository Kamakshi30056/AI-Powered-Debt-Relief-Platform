import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Wallet,
  DollarSign,
  CreditCard,
  Activity,
  Heart,
  TrendingUp,
  PiggyBank,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  AreaChart,
  Area,
  LineChart,
  Line,
} from 'recharts';
import { getDashboard } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/common/StatCard';

const CHART_COLORS = ['#10B981', '#2563EB', '#06B6D4', '#8B5CF6', '#F59E0B', '#EF4444'];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

const formatCurrency = (value) => {
  if (value === null || value === undefined) return '₹0';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(value);
};

const getScoreColor = (score) => {
  if (score === null || score === undefined) return 'text-slate-400';
  if (score >= 80) return 'text-emerald-400';
  if (score >= 60) return 'text-yellow-400';
  if (score >= 40) return 'text-orange-400';
  return 'text-red-400';
};

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 shadow-xl">
      {label && <p className="text-slate-400 text-xs mb-1">{label}</p>}
      {payload.map((item, i) => (
        <p key={i} className="text-sm font-medium" style={{ color: item.color || item.fill }}>
          {item.name}: {typeof item.value === 'number' && item.value > 100
            ? formatCurrency(item.value)
            : item.value}
        </p>
      ))}
    </div>
  );
};

const SkeletonCard = () => (
  <div className="bg-slate-800/60 backdrop-blur border border-slate-700/50 rounded-2xl p-6 animate-pulse">
    <div className="flex items-center gap-4">
      <div className="w-12 h-12 bg-slate-700 rounded-xl" />
      <div className="flex-1">
        <div className="h-3 bg-slate-700 rounded w-20 mb-2" />
        <div className="h-6 bg-slate-700 rounded w-28" />
      </div>
    </div>
  </div>
);

const SkeletonChart = () => (
  <div className="bg-slate-800/60 backdrop-blur border border-slate-700/50 rounded-2xl p-6 animate-pulse">
    <div className="h-4 bg-slate-700 rounded w-40 mb-6" />
    <div className="h-64 bg-slate-700/50 rounded-xl" />
  </div>
);

const ChartCard = ({ title, children }) => (
  <motion.div
    variants={itemVariants}
    className="bg-slate-800/60 backdrop-blur border border-slate-700/50 rounded-2xl p-6"
  >
    <h3 className="text-lg font-semibold text-white mb-4">{title}</h3>
    {children}
  </motion.div>
);

const DashboardPage = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getDashboard();
        setData(res.data || res);
      } catch (err) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const currentDate = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-slate-700 rounded w-72 mb-2" />
          <div className="h-4 bg-slate-700 rounded w-48" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonChart key={i} />
          ))}
        </div>
      </div>
    );
  }

  const loanSummary = data?.loan_summary || {};
  const financialHealth = data?.financial_health || {};
  const charts = data?.charts || {};

  const debtStressScore = financialHealth.debt_stress_score;
  const healthScore = financialHealth.health_score;

  const stats = [
    {
      title: 'Total Loans',
      value: loanSummary.total_loans ?? 0,
      icon: Wallet,
      color: 'emerald',
    },
    {
      title: 'Total Outstanding',
      value: formatCurrency(loanSummary.total_outstanding),
      icon: DollarSign,
      color: 'blue',
    },
    {
      title: 'Monthly EMI',
      value: formatCurrency(loanSummary.total_emi),
      icon: CreditCard,
      color: 'cyan',
    },
    {
      title: 'Debt Stress Score',
      value: debtStressScore ?? '—',
      icon: Activity,
      color: debtStressScore >= 70 ? 'red' : debtStressScore >= 40 ? 'yellow' : 'emerald',
    },
    {
      title: 'Financial Health',
      value: healthScore ?? '—',
      icon: Heart,
      color: healthScore >= 70 ? 'emerald' : healthScore >= 40 ? 'yellow' : 'red',
    },
    {
      title: 'Monthly Surplus',
      value: formatCurrency(financialHealth.monthly_surplus),
      icon: TrendingUp,
      color: (financialHealth.monthly_surplus || 0) >= 0 ? 'emerald' : 'red',
    },
    {
      title: 'Settlement Savings',
      value: formatCurrency(financialHealth.potential_savings),
      icon: PiggyBank,
      color: 'purple',
    },
  ];

  const emiDistribution = charts.emi_distribution || [];
  const statusDistribution = charts.status_distribution || [];
  const debtTrend = charts.debt_trend || [];
  const paymentTrend = charts.payment_trend || [];

  return (
    <motion.div
      className="p-6 space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl md:text-3xl font-bold text-white">
          Welcome back, {user?.full_name || user?.username || 'User'}
        </h1>
        <p className="text-slate-400 mt-1">{currentDate}</p>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        variants={containerVariants}
      >
        {stats.map((stat) => (
          <motion.div key={stat.title} variants={itemVariants}>
            <StatCard
              title={stat.title}
              value={stat.value}
              icon={stat.icon}
              color={stat.color}
            />
          </motion.div>
        ))}
      </motion.div>

      {/* Charts Grid */}
      <motion.div
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        variants={containerVariants}
      >
        {/* EMI Distribution Pie Chart */}
        <ChartCard title="EMI Distribution">
          {emiDistribution.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={emiDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={4}
                  dataKey="value"
                  nameKey="name"
                >
                  {emiDistribution.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={CHART_COLORS[index % CHART_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  wrapperStyle={{ color: '#94a3b8', fontSize: '13px' }}
                  iconType="circle"
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-500">
              No EMI data available
            </div>
          )}
        </ChartCard>

        {/* Loan by Status Bar Chart */}
        <ChartCard title="Loans by Status">
          {statusDistribution.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={statusDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={{ stroke: '#475569' }} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={{ stroke: '#475569' }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" fill="#10B981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-500">
              No status data available
            </div>
          )}
        </ChartCard>

        {/* Debt Trend Area Chart */}
        <ChartCard title="Debt Trend">
          {debtTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={debtTrend}>
                <defs>
                  <linearGradient id="debtGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={{ stroke: '#475569' }} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={{ stroke: '#475569' }} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#2563EB"
                  fill="url(#debtGradient)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-500">
              No debt trend data available
            </div>
          )}
        </ChartCard>

        {/* Monthly Payments Line Chart */}
        <ChartCard title="Monthly Payments">
          {paymentTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={paymentTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={{ stroke: '#475569' }} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={{ stroke: '#475569' }} />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#06B6D4"
                  strokeWidth={2}
                  dot={{ fill: '#06B6D4', r: 4, strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: '#06B6D4', strokeWidth: 2, stroke: '#0f172a' }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-slate-500">
              No payment data available
            </div>
          )}
        </ChartCard>
      </motion.div>
    </motion.div>
  );
};

export default DashboardPage;
