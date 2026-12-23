import React from 'react';

export default class EditorialErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering error occurred.'
    };
  }

  componentDidCatch(error, info) {
    console.error('[EditorialErrorBoundary]', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          style={{
            padding: '24px',
            margin: '24px auto',
            maxWidth: '640px',
            border: '1px solid var(--border-color, #2B2B2A)',
            background: 'var(--bg-surface, #F4F3EF)',
            color: 'var(--text-primary, #1A1A1A)',
            fontFamily: 'var(--font-mono, "Chakra Petch", monospace)'
          }}
        >
          <p style={{ margin: '0 0 12px', fontWeight: 700, fontSize: '14px', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            Something went wrong
          </p>
          <p style={{ margin: '0 0 16px', fontSize: '14px', lineHeight: 1.5 }}>
            {this.state.errorMessage}
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            style={{
              padding: '10px 16px',
              border: '1px solid #1A1A1A',
              background: '#FF5E1F',
              color: '#1A1A1A',
              fontFamily: 'inherit',
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              cursor: 'pointer'
            }}
          >
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
