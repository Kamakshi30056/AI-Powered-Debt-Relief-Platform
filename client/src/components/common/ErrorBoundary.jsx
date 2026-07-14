import { Component } from 'react';
import { AlertTriangle } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary] Caught error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#0f172a] dark:bg-[#0f172a] bg-slate-50 p-4">
          <div className="max-w-md w-full rounded-2xl bg-slate-800/80 dark:bg-slate-800/80 bg-white border border-slate-700/50 dark:border-slate-700/50 border-slate-200 p-8 text-center shadow-xl backdrop-blur-md">
            <div className="flex justify-center mb-4">
              <div className="w-14 h-14 rounded-full bg-red-500/10 flex items-center justify-center">
                <AlertTriangle className="text-red-400" size={28} />
              </div>
            </div>

            <h2 className="text-xl font-bold text-white dark:text-white text-slate-900 mb-2">
              Something went wrong
            </h2>

            <p className="text-sm text-slate-400 dark:text-slate-400 text-slate-500 mb-6 break-words">
              {this.state.error?.message || 'An unexpected error occurred.'}
            </p>

            <button
              onClick={this.handleReset}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 text-white text-sm font-semibold hover:from-emerald-600 hover:to-emerald-700 transition-all duration-200 shadow-lg shadow-emerald-500/20"
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
