import { normaliser } from './liste-libre'
export const memeNom = (a: string, b: string) => normaliser(a) === normaliser(b)
