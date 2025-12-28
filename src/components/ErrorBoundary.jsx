/**
 * Error Boundary Component
 * Catches React errors and displays a fallback UI
 */

import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-black flex items-center justify-center p-4" dir="rtl">
          <div className="max-w-md w-full bg-amber-900/20 border border-amber-600/40 rounded-lg p-6">
            <h2 className="text-2xl font-bold text-amber-400 mb-4">שגיאה</h2>
            <p className="text-amber-200/80 mb-4">
              משהו השתבש. אנא רענן את הדף או נסה שוב מאוחר יותר.
            </p>
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.reload();
              }}
              className="w-full bg-amber-600/80 text-black p-3 rounded hover:bg-amber-500 transition-colors font-bold"
            >
              רענן דף
            </button>
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="mt-4 text-xs text-amber-500/60">
                <summary className="cursor-pointer mb-2">פרטי שגיאה (פיתוח)</summary>
                <pre className="overflow-auto p-2 bg-black/50 rounded">
                  {this.state.error.toString()}
                  {this.state.error.stack}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

