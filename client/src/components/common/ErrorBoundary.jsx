import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center px-4" style={{
          background: 'linear-gradient(180deg, #050816 0%, #0b1224 100%)',
        }}>
          <div className="text-center max-w-md">
            <div className="size-24 bg-rose-500/15 border border-rose-400/30 rounded-3xl flex items-center justify-center text-rose-400 mx-auto mb-8">
              <AlertTriangle size={48} />
            </div>
            <h1 className="text-3xl font-bold text-slate-100 mb-4">Something Went Wrong</h1>
            <p className="text-slate-400 mb-8">
              An unexpected error occurred. Please try refreshing the page or contact support if the issue persists.
            </p>
            {this.state.error && (
              <p className="text-rose-400/80 text-sm bg-rose-500/10 border border-rose-400/20 px-4 py-3 rounded-xl mb-6 font-mono text-left break-all">
                {this.state.error.message}
              </p>
            )}
            <button
              onClick={this.handleReset}
              className="inline-flex items-center gap-2 px-6 py-3 text-white font-medium rounded-lg transition-all active:scale-95"
              style={{
                background: 'linear-gradient(135deg, #0ea5e9 0%, #6366f1 50%, #8b5cf6 100%)',
              }}
            >
              <RefreshCw size={18} />
              Try Again
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
