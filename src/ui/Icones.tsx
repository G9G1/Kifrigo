const P: Record<string, string> = {
  maison: 'M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z', frigo: 'M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM5 10h14M9 6v1.5M9 13v3',
  livre: 'M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5zM12 6v14', reglages: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5',
  retour: 'M15 5l-7 7 7 7', suivant: 'M9 5l7 7-7 7', croix: 'M6 6l12 12M18 6 6 18', plus: 'M12 5v14M5 12h14', moins: 'M5 12h14', coche: 'M5 12.5l4.5 4.5L19 7.5', loupe: 'M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14zM16.5 16.5 21 21',
  horloge: 'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM12 7v5.5l3.5 2', pause: 'M8 5v14M16 5v14', lecture: 'M8 5l11 7-11 7z', de: 'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01', filtre: 'M4 6h16M7 12h10M10 18h4', liste: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
}
export const Icone = ({ nom, t = 24, className }: { nom: keyof typeof P | string; t?: number; className?: string }) => (
  <svg width={t} height={t} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><path d={P[nom]} /></svg>
)
