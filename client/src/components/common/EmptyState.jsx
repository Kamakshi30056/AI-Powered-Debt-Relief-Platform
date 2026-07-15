import { motion } from 'framer-motion';
import { Inbox } from 'lucide-react';

export default function EmptyState({ icon: Icon, title, description, actionLabel, onAction }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="flex flex-col items-center justify-center py-16 px-6 text-center"
    >
      <div className="text-slate-500 dark:text-slate-500 text-slate-400 mb-4">
        {Icon ? (
          typeof Icon === 'function' || (typeof Icon === 'object' && Icon.$$typeof) ? (
            <Icon size={56} />
          ) : (
            Icon
          )
        ) : (
          <Inbox size={56} />
        )}
      </div>

      <h3 className="text-xl font-semibold text-white dark:text-white text-slate-900 mb-2">
        {title}
      </h3>

      <p className="text-sm text-slate-400 dark:text-slate-400 text-slate-500 max-w-sm mb-6">
        {description}
      </p>

      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-semibold hover:from-emerald-600 hover:to-emerald-700 transition-all duration-200 shadow-lg shadow-emerald-500/20"
        >
          {actionLabel}
        </button>
      )}
    </motion.div>
  );
}
