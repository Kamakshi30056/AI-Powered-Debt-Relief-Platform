import { motion } from 'framer-motion';

const colorGradients = {
  primary: 'from-emerald-500 to-emerald-400',
  danger: 'from-red-500 to-red-400',
  warning: 'from-amber-500 to-amber-400',
  secondary: 'from-blue-500 to-blue-400',
};

export default function ProgressBar({ value = 0, max = 100, label, color = 'primary' }) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  const gradient = colorGradients[color] || colorGradients.primary;

  return (
    <div className="w-full">
      {/* Label row */}
      {label && (
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-sm font-medium text-slate-300 dark:text-slate-300 text-slate-600">
            {label}
          </span>
          <span className="text-sm font-semibold text-slate-200 dark:text-slate-200 text-slate-700">
            {Math.round(percentage)}%
          </span>
        </div>
      )}

      {/* Bar */}
      <div className="w-full h-3 bg-slate-700 dark:bg-slate-700 bg-slate-200 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className={`h-full rounded-full bg-gradient-to-r ${gradient}`}
          style={{
            boxShadow: percentage > 0 ? '0 0 8px rgba(16,185,129,0.3)' : 'none',
          }}
        />
      </div>
    </div>
  );
}
