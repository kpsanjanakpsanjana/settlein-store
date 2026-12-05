import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in component tree:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[400px] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-2xl p-8 border border-settle-stone shadow-subtle text-center space-y-4">
            <div className="w-14 h-14 bg-settle-softPeach/50 text-settle-text rounded-full flex items-center justify-center mx-auto">
              <AlertTriangle className="w-7 h-7 text-amber-700" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-settle-text">
              Something went wrong
            </h2>
            <p className="text-sm text-settle-mutedText">
              We encountered an unexpected error while loading this page. Don't worry, your cart is safe.
            </p>
            <button
              onClick={() => {
                this.setState({ hasError: false });
                window.location.reload();
              }}
              className="btn-primary inline-flex items-center gap-2 text-sm"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reload Page</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
