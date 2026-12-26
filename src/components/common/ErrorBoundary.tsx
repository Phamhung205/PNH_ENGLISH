import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message?: string;
}

/** Catches render-time errors anywhere in the tree and shows a recoverable UI. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Frontend-only build: surface to console for debugging.
    console.error('[ENGLISH HUB] Render error:', error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, message: undefined });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center p-6">
          <ErrorState
            title="Đã xảy ra lỗi giao diện"
            description="Một thành phần không thể hiển thị. Bạn có thể thử khôi phục; nếu lỗi tiếp diễn hãy tải lại trang."
            errorCode="REACT_RENDER_ERROR"
            action={
              <Button variant="primary" size="sm" onClick={this.handleReset}>
                Khôi phục giao diện
              </Button>
            }
          />
        </div>
      );
    }

    return this.props.children;
  }
}
