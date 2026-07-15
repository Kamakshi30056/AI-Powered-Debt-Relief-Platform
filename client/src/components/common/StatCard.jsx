import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

const colorMap = {
  primary: {
    gradient: 'from-emerald-500/20 to-emerald-600/10',
    icon: 'text-emerald-400',
  },
  secondary: {
    gradient: 'from-blue-500/20 to-blue-600/10',
    icon: 'text-blue-400',
  },
  accent: {
    gradient: 'from-cyan-500/20 to-cyan-600/10',
    icon: 'text-cyan-400',
  },
  danger: {
    gradient: 'from-red-500/20 to-red-600/10',
    icon: 'text-red-400',
  },
  warning: {
    gradient: 'from-amber-500/20 to-amber-600/10',
    icon: 'text-amber-400',
  },
};

export default function StatCard({ title, value, subtitle, icon: Icon, trend, color = 'primary' }) {
  const palette = colorMap[color] || colorMap.primary;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="relative overflow-hidden rounded-2xl p-5 backdrop-blur-md
        bg-slate-800/60 border border-slate-700/50
        dark:bg-slate-800/60 dark:border-slate-700/50
        bg-white/80 border-slate-200
        shadow-lg"
    >
      {/* Subtle decorative glow */}
      <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-emerald-500/5 blur-2xl pointer-events-none" />

      <div className="flex items-start gap-4">
        {/* Icon */}
        <div
          className={`flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br ${palette.gradient} flex items-center justify-center ${palette.icon}`}
        >
          {Icon && (
            typeof Icon === 'function' || (typeof Icon === 'object' && Icon.$$typeof) ? (
              <Icon size={24} className="flex-shrink-0" />
            ) : (
              Icon
            )
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className="text-sm text-slate-400 dark:text-slate-400 text-slate-500 font-medium">
            {title}
          </p>
          <p className="text-2xl font-bold text-white dark:text-white text-slate-900 mt-0.5 tracking-tight">
            {value}
          </p>

          {/* Subtitle & trend */}
          <div className="flex items-center gap-2 mt-1">
            {trend !== undefined && trend !== null && (
              <span
                className={`inline-flex items-center gap-0.5 text-xs font-semibold ${
                  trend >= 0 ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {trend >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                {Math.abs(trend).toFixed(1)}%
              </span>
            )}
            {subtitle && (
              <span className="text-xs text-slate-500 dark:text-slate-500 text-slate-400">
                {subtitle}
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
