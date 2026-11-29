import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}
interface State {
  failed: boolean;
}

/** Stops one unexpected error from turning the whole site into a blank white page. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Anuranan UI error:', error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white px-6 text-center">
        <h1 className="text-2xl font-bold text-navy">Something went wrong</h1>
        <p className="max-w-md text-sm text-muted">
          The page could not be displayed. Please reload, or return to the home page.
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-lg bg-teal px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy"
          >
            Reload page
          </button>
          <a
            href="#home"
            onClick={() => this.setState({ failed: false })}
            className="rounded-lg border border-mint-deep px-5 py-2.5 text-sm font-semibold text-navy hover:bg-mint"
          >
            Go to home
          </a>
        </div>
      </div>
    );
  }
}
