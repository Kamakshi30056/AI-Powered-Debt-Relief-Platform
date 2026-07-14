import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { updateProfile, changePassword, updateApiKey } from '../../services/api';
import { Settings, User, Key, Shield, Sun, Moon, Sparkles, Save, RefreshCw, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { user, login } = useAuth();
  const { theme, toggleTheme } = useTheme();

  // Tab state
  const [activeTab, setActiveTab] = useState('profile');

  // Form states
  const [profileForm, setProfileForm] = useState({
    username: '',
    full_name: '',
    phone: '',
    monthly_income: 0
  });

  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });

  const [geminiKey, setGeminiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm({
        username: user.username || '',
        full_name: user.full_name || '',
        phone: user.phone || '',
        monthly_income: user.monthly_income || 0
      });
    }
  }, [user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await updateProfile(profileForm);
      // Reload profile
      const updatedUser = { ...user, ...res.data };
      // Save to storage or auth context
      localStorage.setItem('user', JSON.stringify(updatedUser));
      // Re-trigger auth check (or just trigger login to reload state)
      window.location.reload();
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      toast.error('New passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await changePassword({
        current_password: passwordForm.current_password,
        new_password: passwordForm.new_password
      });
      toast.success('Password changed successfully!');
      setPasswordForm({
        current_password: '',
        new_password: '',
        confirm_password: ''
      });
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const handleApiKeySubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateApiKey({ api_key: geminiKey });
      toast.success('Gemini API Key updated successfully!');
      setGeminiKey('');
      // Reload page to re-fetch profile and update has_gemini_key flag
      window.location.reload();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to update API key');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="p-6 max-w-4xl mx-auto space-y-6"
    >
      <div>
        <h1 className="text-3xl font-black text-slate-950 dark:text-white flex items-center gap-2">
          <Settings className="h-8 w-8 text-primary" /> Settings
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Manage your personal details, secure your account, or configure third-party API keys.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        
        {/* Left Navigation Menu */}
        <div className="md:w-1/4 flex flex-col gap-2 shrink-0">
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl font-semibold text-sm transition text-left cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-primary text-white shadow-md'
                : 'bg-white/50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-600 dark:text-slate-300'
            }`}
          >
            <User className="h-4.5 w-4.5" />
            Profile Details
          </button>
          
          <button
            onClick={() => setActiveTab('security')}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl font-semibold text-sm transition text-left cursor-pointer ${
              activeTab === 'security'
                ? 'bg-primary text-white shadow-md'
                : 'bg-white/50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Shield className="h-4.5 w-4.5" />
            Security & Auth
          </button>
          
          <button
            onClick={() => setActiveTab('gemini')}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl font-semibold text-sm transition text-left cursor-pointer ${
              activeTab === 'gemini'
                ? 'bg-primary text-white shadow-md'
                : 'bg-white/50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Sparkles className="h-4.5 w-4.5" />
            Gemini Integrations
          </button>
          
          <button
            onClick={() => setActiveTab('preferences')}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl font-semibold text-sm transition text-left cursor-pointer ${
              activeTab === 'preferences'
                ? 'bg-primary text-white shadow-md'
                : 'bg-white/50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-600 dark:text-slate-300'
            }`}
          >
            {theme === 'dark' ? <Moon className="h-4.5 w-4.5" /> : <Sun className="h-4.5 w-4.5" />}
            Preferences
          </button>
        </div>

        {/* Right Settings Pane */}
        <div className="flex-1">
          <div className="glass-card rounded-2xl p-6 min-h-[400px]">
            
            {/* PROFILE TAB */}
            {activeTab === 'profile' && (
              <form onSubmit={handleProfileSubmit} className="space-y-4">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Profile Details</h2>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-600 dark:text-slate-400">Username</label>
                    <input
                      type="text"
                      value={profileForm.username}
                      onChange={(e) => setProfileForm({ ...profileForm, username: e.target.value })}
                      required
                      className="w-full bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/45 transition"
                    />
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-600 dark:text-slate-400">Full Name</label>
                    <input
                      type="text"
                      value={profileForm.full_name}
                      onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/45 transition"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-600 dark:text-slate-400">Phone Number</label>
                    <input
                      type="text"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/45 transition"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-600 dark:text-slate-400">Monthly Net Income (₹)</label>
                    <input
                      type="number"
                      value={profileForm.monthly_income}
                      onChange={(e) => setProfileForm({ ...profileForm, monthly_income: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/45 transition"
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="gradient-primary text-white font-bold py-2.5 px-6 rounded-xl shadow hover:shadow-md transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {loading ? <RefreshCw className="h-4.5 w-4.5 animate-spin" /> : <Save className="h-4.5 w-4.5" />}
                    Save Changes
                  </button>
                </div>
              </form>
            )}

            {/* SECURITY TAB */}
            {activeTab === 'security' && (
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Change Password</h2>
                
                <div className="space-y-4 max-w-md">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-600 dark:text-slate-400">Current Password</label>
                    <input
                      type="password"
                      value={passwordForm.current_password}
                      onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })}
                      required
                      className="w-full bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/45 transition"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-600 dark:text-slate-400">New Password</label>
                    <input
                      type="password"
                      value={passwordForm.new_password}
                      onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
                      required
                      className="w-full bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/45 transition"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-600 dark:text-slate-400">Confirm New Password</label>
                    <input
                      type="password"
                      value={passwordForm.confirm_password}
                      onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })}
                      required
                      className="w-full bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/45 transition"
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="gradient-primary text-white font-bold py-2.5 px-6 rounded-xl shadow hover:shadow-md transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {loading ? <RefreshCw className="h-4.5 w-4.5 animate-spin" /> : <Key className="h-4.5 w-4.5" />}
                    Update Password
                  </button>
                </div>
              </form>
            )}

            {/* GEMINI TAB */}
            {activeTab === 'gemini' && (
              <form onSubmit={handleApiKeySubmit} className="space-y-4">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Google Gemini Integration</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl mb-4 leading-relaxed">
                  Provide your personal Gemini API key. If configured, our platform will run calculations directly on your quota. 
                  If not configured, the platform falls back to the system environment key.
                </p>

                <div className="space-y-4 max-w-xl">
                  {user?.has_gemini_key && (
                    <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-sm font-semibold rounded-xl flex items-center gap-2">
                      <Sparkles className="h-4.5 w-4.5" />
                      Gemini API Key is already configured on this account.
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-slate-600 dark:text-slate-400">Gemini API Key</label>
                    <div className="relative">
                      <input
                        type={showKey ? 'text' : 'password'}
                        value={geminiKey}
                        onChange={(e) => setGeminiKey(e.target.value)}
                        placeholder={user?.has_gemini_key ? '••••••••••••••••••••••••••••••••' : 'AIzaSy...'}
                        required
                        className="w-full bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl pl-4 pr-11 py-2.5 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/45 transition font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowKey(!showKey)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                      >
                        {showKey ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="gradient-primary text-white font-bold py-2.5 px-6 rounded-xl shadow hover:shadow-md transition flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {loading ? <RefreshCw className="h-4.5 w-4.5 animate-spin" /> : <Save className="h-4.5 w-4.5" />}
                    Save API Key
                  </button>
                </div>
              </form>
            )}

            {/* PREFERENCES TAB */}
            {activeTab === 'preferences' && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">App Preferences</h2>

                <div className="flex items-center justify-between max-w-md p-4 bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 rounded-xl">
                  <div>
                    <h3 className="font-bold text-slate-850 dark:text-white text-base">Interface Theme</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Toggle between Dark and Light mode interface.</p>
                  </div>

                  <button
                    onClick={toggleTheme}
                    className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-primary dark:hover:border-primary text-slate-800 dark:text-white rounded-xl shadow transition cursor-pointer"
                  >
                    {theme === 'dark' ? <Sun className="h-5 w-5 text-amber-500" /> : <Moon className="h-5 w-5 text-indigo-650" />}
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </motion.div>
  );
}
