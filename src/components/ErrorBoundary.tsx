import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen w-screen items-center justify-center bg-[#181A24] p-4">
          <div className="comic-panel w-full max-w-md rounded-2xl bg-[#FFF7E6] p-6 text-center text-[#141118]">
            <h1 className="font-comic-ar text-3xl text-[#DC2626]">حدث خطأ غير متوقع</h1>
            <p className="mt-2 text-xs font-bold text-[#4B5563] break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="comic-btn mt-4 rounded-xl bg-[#FACC15] px-6 py-2.5 text-sm font-black text-[#141118] cursor-pointer"
            >
              إعادة التحميل / Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
