import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ShieldAlert, Home } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 text-center select-none overflow-hidden relative">
      {/* Background gradients */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="glass-card max-w-md w-full rounded-2xl p-8 border border-slate-800 bg-slate-950/65 backdrop-blur-xl space-y-6 relative z-10"
      >
        <div className="h-16 w-16 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl flex items-center justify-center mx-auto animate-bounce">
          <ShieldAlert className="h-9 w-9" />
        </div>

        <div className="space-y-2">
          <h1 className="text-6xl font-black text-white tracking-wider">404</h1>
          <h2 className="text-xl font-bold text-slate-200">Page Not Found</h2>
          <p className="text-slate-400 text-sm max-w-sm mx-auto leading-relaxed">
            The page you are looking for does not exist, has been removed, or has had its name changed.
          </p>
        </div>

        <div className="pt-2">
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center gap-2 gradient-primary hover:opacity-95 text-white font-bold py-3 px-6 rounded-xl w-full transition shadow-lg"
          >
            <Home className="h-5 w-5" />
            Back to Safety
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
