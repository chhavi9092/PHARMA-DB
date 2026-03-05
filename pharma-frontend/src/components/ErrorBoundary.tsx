import { Component, ReactNode, ErrorInfo } from 'react'

interface State { hasError: boolean; error: Error | null }

export default class ErrorBoundary extends Component<{ children: ReactNode }, State> {
    state: State = { hasError: false, error: null }

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error }
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        console.error('[ErrorBoundary]', error, info)
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{
                    minHeight: '100vh',
                    background: '#0B1121',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '2rem',
                    fontFamily: 'monospace'
                }}>
                    <div style={{
                        background: '#111827',
                        border: '1px solid #ef4444',
                        borderRadius: '1rem',
                        padding: '2rem',
                        maxWidth: '700px',
                        width: '100%'
                    }}>
                        <h2 style={{ color: '#ef4444', marginBottom: '1rem', fontSize: '1.25rem' }}>
                            ⚠️ React Error Boundary
                        </h2>
                        <p style={{ color: '#94a3b8', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                            {this.state.error?.message}
                        </p>
                        <pre style={{
                            color: '#64748b',
                            fontSize: '0.75rem',
                            overflow: 'auto',
                            background: '#0B1121',
                            padding: '1rem',
                            borderRadius: '0.5rem',
                            marginTop: '1rem',
                            whiteSpace: 'pre-wrap'
                        }}>
                            {this.state.error?.stack}
                        </pre>
                        <button
                            onClick={() => this.setState({ hasError: false, error: null })}
                            style={{
                                marginTop: '1.5rem',
                                padding: '0.5rem 1.5rem',
                                background: '#4f46e5',
                                color: 'white',
                                border: 'none',
                                borderRadius: '0.5rem',
                                cursor: 'pointer',
                                fontSize: '0.875rem'
                            }}
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            )
        }
        return this.props.children
    }
}
