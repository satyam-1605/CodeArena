import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { Sentry } from '../utils/sentry';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
    if (import.meta.env.VITE_SENTRY_DSN) {
      Sentry.captureException(error, { extra: errorInfo });
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-4 font-inter" style={{ background: '#0a0a0f' }}>
          <div className="max-w-md w-full rounded-2xl p-8 text-center"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(239,68,68,0.2)' }}>
            <div className="w-16 h-16 mx-auto mb-5 rounded-2xl flex items-center justify-center"
              style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
              <AlertTriangle size={32} className="text-[#ef4444]" />
            </div>
            <h2 className="text-xl font-bold text-[#f0f0f5] mb-2">Something went wrong</h2>
            <p className="text-sm text-[#8888a0] mb-6 leading-relaxed">
              An unexpected error occurred. Try refreshing the page or going back home.
            </p>
            {this.state.error?.message && (
              <div className="rounded-xl p-3 mb-5 text-left"
                style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <p className="text-xs font-jetbrains text-[#ef4444] break-all">
                  {this.state.error.message}
                </p>
              </div>
            )}
            <div className="flex gap-3 justify-center">
              <button onClick={this.handleRetry}
                className="btn-shimmer flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white shadow-lg shadow-indigo-500/20"
                style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
                <RefreshCw size={14} /> Try Again
              </button>
              <button onClick={this.handleGoHome}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-[#8888a0] hover:text-[#f0f0f5] transition-colors"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <Home size={14} /> Go Home
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
