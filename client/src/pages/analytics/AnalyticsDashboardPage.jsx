import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getAnalyticsHistory, getDashboard, saveSnapshot } from '../../services/api';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, Legend, PieChart, Pie, Cell, LineChart, Line 
} from 'recharts';
import { TrendingUp, Award, DollarSign, Calendar, Save, Percent, RefreshCw, BarChart2, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AnalyticsDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [savingSnapshot, setSavingSnapshot] = useState(false);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [historyData, setHistoryData] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [dashboardRes, historyRes] = await Promise.all([
        getDashboard(),
        getAnalyticsHistory()
      ]);
      setAnalyticsData(dashboardRes.data);
      
      // Format history data for charting
      const formattedHistory = historyRes.data.map(item => ({
        date: new Date(item.snapshot_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
        outstanding: item.total_outstanding,
        emi: item.total_emi,
        health: item.financial_health_score,
        stress: item.debt_stress_score,
      })).reverse(); // Oldest first for charts
      
      setHistoryData(formattedHistory);
    } catch (err) {
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSnapshot = async () => {
    setSavingSnapshot(true);
    try {
      await saveSnapshot();
      toast.success('Financial snapshot recorded successfully!');
      fetchData(); // Reload charts
    } catch (err) {
      toast.error('Failed to save financial snapshot');
    } finally {
      setSavingSnapshot(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-40">
        <div className="h-10 w-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  const { summary = {}, loan_distribution = [], recent_activities = [] } = analyticsData || {};
  const COLORS = ['#10B981', '#2563EB', '#06B6D4', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

  // Map backend types to charts
  const pieData = loan_distribution.map(item => ({
    name: item.loan_type.toUpperCase().replace('_', ' '),
    value: item.outstanding_amount,
    count: item.loan_count
  }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="p-6 max-w-5xl mx-auto space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-950 dark:text-white flex items-center gap-2">
            <BarChart2 className="h-8 w-8 text-primary" /> Advanced Analytics
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Dive deep into your debt distributions, monthly payments, and stress timelines.
          </p>
        </div>

        <button
          onClick={handleSaveSnapshot}
          disabled={savingSnapshot}
          className="gradient-primary hover:opacity-95 text-white font-bold py-3 px-5 rounded-xl shadow-lg hover:shadow-xl transition flex items-center gap-2 cursor-pointer text-sm disabled:opacity-50"
        >
          {savingSnapshot ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Record Snapshot
        </button>
      </div>

      {/* Top statistics cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card rounded-2xl p-5 border border-slate-200/80 dark:border-slate-850">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">Total Outstanding</span>
            <DollarSign className="h-5 w-5 text-red-500" />
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-slate-900 dark:text-white">
              ₹{(summary.total_outstanding || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </span>
            <p className="text-xs text-slate-400 mt-1">Active interest-bearing debt</p>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-slate-200/80 dark:border-slate-850">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">Monthly EMI Load</span>
            <Calendar className="h-5 w-5 text-blue-500" />
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-slate-900 dark:text-white">
              ₹{(summary.total_emi || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
            </span>
            <p className="text-xs text-slate-400 mt-1">Total outflow per month</p>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-slate-200/80 dark:border-slate-850">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">Financial Health</span>
            <Award className="h-5 w-5 text-emerald-500" />
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-slate-900 dark:text-white">
              {summary.financial_health_score || 0}/100
            </span>
            <p className="text-xs text-slate-400 mt-1">Overall wellness calculation</p>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 border border-slate-200/80 dark:border-slate-850">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">Settlement Target</span>
            <Percent className="h-5 w-5 text-cyan-500" />
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-slate-900 dark:text-white">
              {summary.recommended_settlement_pct || 0}%
            </span>
            <p className="text-xs text-slate-400 mt-1">Recommended target offer</p>
          </div>
        </div>
      </div>

      {/* Grid of main charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Outstanding debt distribution */}
        <div className="glass-card rounded-2xl p-6 border border-slate-200/80 dark:border-slate-850">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Debt Distribution by Type</h2>
          <div className="h-72">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value) => `₹${value.toLocaleString('en-IN')}`}
                    contentStyle={{ borderRadius: '0.75rem', border: 'none' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">No debt records found</div>
            )}
          </div>
        </div>

        {/* Financial health timeline */}
        <div className="glass-card rounded-2xl p-6 border border-slate-200/80 dark:border-slate-850">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Financial Health & Stress Timeline</h2>
          <div className="h-72">
            {historyData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={historyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip contentStyle={{ borderRadius: '0.75rem', border: 'none' }} />
                  <Legend />
                  <Line type="monotone" dataKey="health" name="Health Score" stroke="#10B981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="stress" name="Stress Level" stroke="#EF4444" strokeWidth={2} strokeDasharray="5 5" dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
                <ShieldAlert className="h-10 w-10 text-slate-300 dark:text-slate-600 mb-2" />
                <p className="text-sm font-semibold">No Timeline Snapshots Recorded</p>
                <p className="text-xs text-slate-500 mt-1 max-w-xs">
                  Record your financial stats using the "Record Snapshot" button to build up a monthly tracker timeline.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Outstanding debt trend */}
        <div className="glass-card rounded-2xl p-6 border border-slate-200/80 dark:border-slate-850">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Debt Reduction Curve</h2>
          <div className="h-72">
            {historyData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={historyData}>
                  <defs>
                    <linearGradient id="colorOutstanding" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value) => `₹${value.toLocaleString('en-IN')}`}
                    contentStyle={{ borderRadius: '0.75rem', border: 'none' }}
                  />
                  <Area type="monotone" dataKey="outstanding" name="Outstanding Debt" stroke="#2563EB" strokeWidth={3} fillOpacity={1} fill="url(#colorOutstanding)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">No timeline data available. Record a snapshot.</div>
            )}
          </div>
        </div>

        {/* EMI load trend */}
        <div className="glass-card rounded-2xl p-6 border border-slate-200/80 dark:border-slate-850">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Monthly Payment Burden (EMI)</h2>
          <div className="h-72">
            {historyData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={historyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value) => `₹${value.toLocaleString('en-IN')}`}
                    contentStyle={{ borderRadius: '0.75rem', border: 'none' }}
                  />
                  <Bar dataKey="emi" name="Monthly outflow" fill="#06B6D4" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400">No timeline data available. Record a snapshot.</div>
            )}
          </div>
        </div>

      </div>
    </motion.div>
  );
}
