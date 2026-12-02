import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { erreur: null }

  static getDerivedStateFromError(erreur) {
    return { erreur }
  }

  render() {
    if (this.state.erreur) {
      return (
        <div className="p-6 bg-red-50 text-error rounded-2xl">
          <h2 className="font-semibold mb-2">Erreur dans cette page</h2>
          <pre className="text-xs whitespace-pre-wrap">{String(this.state.erreur)}</pre>
        </div>
      )
    }
    return this.props.children
  }
}