import { Component, type ReactNode } from 'react'
import { sauvegarde } from '../lib/etat'
/** Si une page plante, on garde la main : revenir à l'accueil, ou sauver ses données. */
export class Secours extends Component<{ children: ReactNode }, { ko: boolean }> {
  state = { ko: false }
  static getDerivedStateFromError() { return { ko: true } }
  render() {
    if (!this.state.ko) return this.props.children
    const b = 'inline-flex min-h-13 items-center rounded-full px-6 font-semibold'
    return <main className="mx-auto grid min-h-dvh max-w-lg content-center gap-5 px-6"><h1 className="text-5xl">Cette page a planté</h1><p className="text-lg text-doux">Tes favoris et ta cuisine sont toujours là. Reviens à l’accueil ; si ça recommence, télécharge ta sauvegarde.</p>
      <div className="flex flex-wrap gap-3"><button className={`${b} bg-tomate text-sur`} onClick={() => { location.hash = '#/'; location.reload() }}>Retour à l’accueil</button>
        <button className={`${b} bg-surface`} onClick={() => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([sauvegarde()], { type: 'application/json' })); a.download = 'kifrigo-sauvegarde.json'; a.click() }}>Télécharger ma sauvegarde</button></div></main>
  }
}
