import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF7F8] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E5D6D9] rounded-2xl p-8 shadow-sm">
            <p className="text-xs font-mono tracking-wider text-[#8B1E2D] mb-2">ACM Creative Évolution</p>
            <h1 className="text-xl font-bold text-[#1C1214] mb-3">
              Une erreur inattendue est survenue
            </h1>
            <p className="text-sm text-[#5F4C50] mb-6 leading-relaxed">
              L’application a rencontré un problème lors du chargement des données. Vous pouvez recharger la page pour réessayer.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#6E1320] rounded-lg hover:bg-[#8B1E2D] transition-colors cursor-pointer"
            >
              Recharger la page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
