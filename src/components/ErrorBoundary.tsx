import React from 'react';

interface Props {
    children: React.ReactNode;
}

interface State {
    hasError: boolean;
}

// Evita que un error de render deje la pantalla en blanco.
class ErrorBoundary extends React.Component<Props, State> {
    state: State = { hasError: false };

    static getDerivedStateFromError(): State {
        return { hasError: true };
    }

    componentDidCatch(error: unknown) {
        // Sin datos personales: solo el nombre del error.
        console.error('Error de interfaz:', error instanceof Error ? error.name : 'desconocido');
    }

    render() {
        if (!this.state.hasError) return this.props.children;
        return (
            <div role="alert" className="flex h-screen w-screen flex-col items-center justify-center gap-4 bg-surface p-6 text-center">
                <p className="text-lg font-semibold text-on-surface">Algo salió mal al mostrar esta pantalla.</p>
                <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="rounded-xl bg-primary px-6 py-3 font-bold text-on-primary"
                >
                    Reintentar
                </button>
            </div>
        );
    }
}

export default ErrorBoundary;
