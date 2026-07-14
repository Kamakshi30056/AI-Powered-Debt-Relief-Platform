const sizeMap = {
  sm: 'w-5 h-5 border-2',
  md: 'w-8 h-8 border-[3px]',
  lg: 'w-12 h-12 border-4',
};

export default function LoadingSpinner({ size = 'md', fullPage = false }) {
  const spinner = (
    <div
      className={`${sizeMap[size] || sizeMap.md} border-slate-700 dark:border-slate-700 border-slate-300 border-t-emerald-500 rounded-full animate-spin`}
    />
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a] dark:bg-[#0f172a] bg-slate-50">
        {spinner}
      </div>
    );
  }

  return <div className="flex items-center justify-center py-8">{spinner}</div>;
}
