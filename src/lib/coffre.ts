/** Chiffrement de ce qui part en ligne : la base ne voit ni les aliments, ni les allergies, ni les photos. Tout vient du code de synchronisation. */
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', LONGUEUR = 12
export const nouveauCode = () => [...crypto.getRandomValues(new Uint8Array(LONGUEUR))].map(x => ALPHABET[x % 32]).join('')
/** « abcd-efgh 2345 » devient ABCDEFGH2345 ; rend undefined si ce n'est pas un code. */
export const lireCode = (t: string) => { const c = t.toUpperCase().replace(/[^A-Z0-9]/g, ''); return c.length === LONGUEUR && [...c].every(x => ALPHABET.includes(x)) ? c : undefined }
export const montrerCode = (c: string) => c.match(/.{1,4}/g)!.join('-')

export function enBase64(o: Uint8Array) { let s = ''; for (let i = 0; i < o.length; i += 32768) s += String.fromCharCode(...o.subarray(i, i + 32768)); return btoa(s) }
export const deBase64 = (t: string) => Uint8Array.from(atob(t), c => c.charCodeAt(0))
const pourAdresse = (o: Uint8Array) => enBase64(o).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const texte = new TextEncoder()

export interface Coffre { foyer: string; nom(cle: string): Promise<string>; fermer(o: Uint8Array<ArrayBuffer>): Promise<string>; ouvrir(t: string): Promise<Uint8Array<ArrayBuffer>> }
export async function ouvrirCoffre(code: string): Promise<Coffre> {
  const s = crypto.subtle, base = await s.importKey('raw', texte.encode(code), 'PBKDF2', false, ['deriveBits'])
  const o = await s.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: texte.encode('kifrigo-synchro-1'), iterations: 200_000 }, base, 768)
  const aes = await s.importKey('raw', o.slice(32, 64), 'AES-GCM', false, ['encrypt', 'decrypt']), hmac = await s.importKey('raw', o.slice(64), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  return {
    foyer: pourAdresse(new Uint8Array(o, 0, 32)),
    nom: async cle => pourAdresse(new Uint8Array(await s.sign('HMAC', hmac, texte.encode(cle)), 0, 16)),
    async fermer(clair) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await s.encrypt({ name: 'AES-GCM', iv }, aes, clair)), r = new Uint8Array(12 + c.length); r.set(iv); r.set(c, 12); return enBase64(r) },
    async ouvrir(t) { const r = deBase64(t); return new Uint8Array(await s.decrypt({ name: 'AES-GCM', iv: r.slice(0, 12) }, aes, r.slice(12))) },
  }
}
