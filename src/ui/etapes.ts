import { useEffect, useState } from 'react'
import { chargerEtapes, etapesPretes } from '../lib/donnees'
/** 'ok' quand les étapes sont là, 'ko' si elles n'ont pas pu être chargées. */
export function useEtapes() {
  const [e, setE] = useState<'ok' | 'ko' | 'attente'>(etapesPretes ? 'ok' : 'attente')
  useEffect(() => { if (e === 'attente') chargerEtapes().then(() => setE('ok'), () => setE('ko')) }, [e])
  return [e, () => setE('attente')] as const
}
