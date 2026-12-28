import { useEffect, useRef, type ReactNode } from 'react'
import { animate, motion, useAnimationFrame, useMotionValue } from 'motion/react'
import { useEtat } from '../lib/etat'
import { mouvementActif } from './route'

/** Bande qui glisse lentement toute seule, qu'on peut pousser du doigt. S'arrête au toucher, au survol, au clavier et hors de l'écran. */
export function Defile({ children, vitesse = 22, label, ecart = 14 }: { children: ReactNode[]; vitesse?: number; label: string; ecart?: number }) {
  const actif = useEtat().mouvement && mouvementActif()
  const cadre = useRef<HTMLDivElement>(null), piste = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0), larg = useRef(0), boucle = useRef(false), vu = useRef(false), tenu = useRef(0), glisse = useRef(false)
  useEffect(() => {
    const mesurer = () => { larg.current = piste.current!.offsetWidth + ecart; boucle.current = piste.current!.offsetWidth > cadre.current!.offsetWidth; cadre.current!.dataset.boucle = String(boucle.current); if (!boucle.current) x.set(0); else if (!x.get()) x.set(-60) }
    const ro = new ResizeObserver(mesurer); ro.observe(piste.current!); ro.observe(cadre.current!); mesurer()
    const io = new IntersectionObserver(([e]) => { vu.current = e.isIntersecting }); io.observe(cadre.current!)
    return () => { ro.disconnect(); io.disconnect() }
  }, [children.length, ecart, x])
  const poser = (v: number) => { const l = larg.current; if (boucle.current && l) x.set((((v % l) - l) % l)) }
  useAnimationFrame((t, dt) => { if (actif && vu.current && boucle.current && t > tenu.current && !document.hidden) poser(x.get() - vitesse * Math.min(dt, 50) / 1000) })
  const copie = (cache: boolean) => <div ref={cache ? undefined : piste} aria-hidden={cache || undefined} inert={cache || undefined} className={`flex shrink-0 ${cache ? 'copie' : ''}`} style={{ gap: ecart }}>{children}</div>
  return (
    <motion.div ref={cadre} role="group" aria-label={label} className="bande overflow-hidden [&[data-boucle=false]]:px-[var(--marge)] [&[data-boucle=false]_.copie]:hidden"
      onPanStart={() => { glisse.current = true; tenu.current = Infinity }} onPan={(_, i) => poser(x.get() + i.delta.x)}
      onPanEnd={(_, i) => { tenu.current = performance.now() + 2500; let d = 0; animate(0, i.velocity.x * .28, { duration: .8, ease: [.16, 1, .3, 1], onUpdate: v => { poser(x.get() + v - d); d = v } }); setTimeout(() => { glisse.current = false }, 60) }}
      onClickCapture={e => { if (glisse.current) { e.preventDefault(); e.stopPropagation() } }}
      onHoverStart={() => { tenu.current = Infinity }} onHoverEnd={() => { tenu.current = performance.now() + 300 }}
      onPointerDown={() => { tenu.current = performance.now() + 4000 }}
      onWheel={e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) poser(x.get() - e.deltaX) }}
      onFocusCapture={e => { tenu.current = Infinity; cadre.current!.scrollLeft = 0; const r = (e.target as HTMLElement).getBoundingClientRect(), c = cadre.current!.getBoundingClientRect(); if ((e.target as HTMLElement).matches(':focus-visible') && (r.left < c.left || r.right > c.right)) poser(x.get() + c.left + 24 - r.left) }}
      onBlurCapture={() => { tenu.current = performance.now() + 800 }}>
      <motion.div className="flex w-max" style={{ x, gap: ecart }}>{copie(false)}{copie(true)}</motion.div>
    </motion.div>
  )
}
