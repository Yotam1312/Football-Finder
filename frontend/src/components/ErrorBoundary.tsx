import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  // When this value changes (we pass the current URL path), the error is cleared.
  // So after a crash, clicking any link in the navbar shows the new page normally.
  resetKey: string;
}

interface ErrorBoundaryState {
  error: Error | null;
}

// ErrorBoundary — catches a crash anywhere in the page below it and shows a friendly
// "Something went wrong" screen instead of a blank white page.
//
// Error boundaries must be class components — React has no hook for this yet.
// The Navbar and BottomNav sit outside the boundary, so they keep working after a crash.
export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  // Called by React when a child component throws while rendering
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  // Log the details so the crash is visible in the browser console while developing
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Page crashed:', error, info.componentStack);
  }

  // Clear the error when the user navigates to another page
  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }

  render() {
    if (!this.state.error) {
      return this.props.children;
    }

    // A failed lazy-page download usually means a new version was deployed (old file names
    // are gone) or the connection dropped — reloading fixes both.
    const isChunkError = /Failed to fetch dynamically imported module|Importing a module script failed/i
      .test(this.state.error.message);

    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4 pb-20 md:pb-0">
        <div className="text-center max-w-md">
          <p className="text-6xl mb-4" aria-hidden="true">⚽</p>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Something went wrong</h1>
          <p className="text-gray-600 mb-8">
            {isChunkError
              ? "This page couldn't load. Check your connection and reload."
              : 'This page hit an unexpected error. Try reloading, or head back to the home page.'}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => window.location.reload()}
              className="bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700 transition-colors"
            >
              Reload page
            </button>
            {/* A plain <a> (not <Link>) does a full page load, which also clears any broken state */}
            <a
              href="/"
              className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors"
            >
              Go Home
            </a>
          </div>
        </div>
      </div>
    );
  }
}
