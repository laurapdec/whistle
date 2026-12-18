import type { Progresso } from './progresso'

/** Pássaros desenhados. Cada um é liberado ao aprender o canto da espécie (id no catálogo). */
export const AVES = {
  bento: { nome: 'Bem-te-vi', especie: 16956 },
  canario: { nome: 'Canário-da-terra', especie: 9864 },
  joao: { nome: 'João-de-barro', especie: 11275 },
  sabia: { nome: 'Sabiá-laranjeira', especie: 12738 },
  quero: { nome: 'Quero-quero', especie: 4867 },
  tucano: { nome: 'Tucanuçu', especie: 18793 },
  arara: { nome: 'Arara-canindé', especie: 19018 },
  periquito: { nome: 'Periquito-rico', especie: 19214 },
  gralha: { nome: 'Gralha-azul', especie: 8481 },
  tangara: { nome: 'Tangará', especie: 14306 },
  soldadinho: { nome: 'Soldadinho', especie: 1584202 },
  cabure: { nome: 'Caburé', especie: 19822 },
} as const
export type Ave = keyof typeof AVES
export type Lugar = 'cabeca' | 'rosto' | 'pescoco'

type Requisito = { nivel: number } | { sementes: number } | { recorde: number } | { desafios: number } | { aves: number }
interface DadosItem { nome: string; lugar: Lugar; req: Requisito }
export const ITENS = {
  laco: { nome: 'Gravata-borboleta', lugar: 'pescoco', req: { nivel: 2 } },
  bone: { nome: 'Boné', lugar: 'cabeca', req: { nivel: 3 } },
  oculos: { nome: 'Óculos redondos', lugar: 'rosto', req: { nivel: 4 } },
  cachecol: { nome: 'Cachecol', lugar: 'pescoco', req: { nivel: 5 } },
  palha: { nome: 'Chapéu de palha', lugar: 'cabeca', req: { nivel: 6 } },
  escuros: { nome: 'Óculos escuros', lugar: 'rosto', req: { nivel: 8 } },
  coroa: { nome: 'Coroa', lugar: 'cabeca', req: { nivel: 10 } },
  cartola: { nome: 'Cartola', lugar: 'cabeca', req: { nivel: 12 } },
  flor: { nome: 'Flor', lugar: 'cabeca', req: { sementes: 60 } },
  binoculo: { nome: 'Binóculo', lugar: 'pescoco', req: { sementes: 120 } },
  fones: { nome: 'Fones', lugar: 'cabeca', req: { sementes: 180 } },
  lenco: { nome: 'Lenço de fogo', lugar: 'pescoco', req: { recorde: 7 } },
  medalha: { nome: 'Medalha', lugar: 'pescoco', req: { desafios: 5 } },
  explorador: { nome: 'Chapéu de explorador', lugar: 'cabeca', req: { aves: 25 } },
} satisfies Record<string, DadosItem>
export type Item = keyof typeof ITENS
export const dadosItem = (i: Item): DadosItem => ITENS[i]

export interface Visual { ave: Ave; cabeca: Item | ''; rosto: Item | ''; pescoco: Item | '' }
export const VISUAL: Visual = { ave: 'bento', cabeca: '', rosto: '', pescoco: '' }

/** Aceita qualquer coisa (dado salvo ou de um amigo) e devolve um visual que dá para desenhar. */
export function limpaVisual(v: unknown): Visual {
  const x = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>
  const item = (lugar: Lugar): Item | '' => {
    const i = x[lugar]
    return typeof i === 'string' && Object.hasOwn(ITENS, i) && ITENS[i as Item].lugar === lugar ? (i as Item) : ''
  }
  return {
    ave: typeof x.ave === 'string' && Object.hasOwn(AVES, x.ave) ? (x.ave as Ave) : 'bento',
    cabeca: item('cabeca'), rosto: item('rosto'), pescoco: item('pescoco'),
  }
}

/** Visual em um nome de arquivo, como "tucano-coroa--laco": vai no link de convite. */
export const codigoVisual = (v: Visual) => [v.ave, v.cabeca, v.rosto, v.pescoco].join('-')
export function leCodigoVisual(c: string | undefined): Visual | null {
  if (!c) return null
  const [ave, cabeca, rosto, pescoco] = c.split('-')
  return limpaVisual({ ave, cabeca, rosto, pescoco })
}

/** XP total para chegar a cada nível: 0, 50, 150, 300, 500... */
export const xpDoNivel = (n: number) => 25 * n * (n - 1)
export function nivelDe(xp: number): number {
  let n = 1
  while (xp >= xpDoNivel(n + 1)) n++
  return n
}
const TITULOS: [number, string][] = [[20, 'Lenda da mata'], [15, 'Mestre do canto'], [10, 'Mateiro'], [6, 'Observador'], [3, 'Curioso'], [1, 'Filhote']]
export const tituloDe = (n: number) => TITULOS.find(([min]) => n >= min)![1]

export const temAve = (p: Progresso, a: Ave) => a === 'bento' || !!p.aves[AVES[a].especie]
export function temItem(p: Progresso, i: Item): boolean {
  const r = dadosItem(i).req
  if ('nivel' in r) return nivelDe(p.xp) >= r.nivel
  if ('recorde' in r) return p.recorde >= r.recorde
  if ('desafios' in r) return p.desafios.length >= r.desafios
  if ('aves' in r) return Object.keys(p.aves).length >= r.aves
  return p.comprados.includes(i)
}
export function comoGanhar(i: Item): string {
  const r = dadosItem(i).req
  return 'nivel' in r ? `Nível ${r.nivel}` : 'recorde' in r ? `${r.recorde} dias seguidos` : 'desafios' in r ? `${r.desafios} desafios vencidos`
    : 'aves' in r ? `${r.aves} pássaros conhecidos` : `${r.sementes} sementes`
}
export const precoDe = (i: Item) => { const r = dadosItem(i).req; return 'sementes' in r ? r.sementes : 0 }

const chaves = <T extends string>(o: Record<T, unknown>) => Object.keys(o) as T[]
export const listaAves = chaves(AVES)
export const listaItens = chaves(ITENS)

export interface Novidades { nivel: number | null; aves: Ave[]; itens: Item[] }
export function novidades(antes: Progresso, depois: Progresso): Novidades {
  const n = nivelDe(depois.xp)
  return {
    nivel: n > nivelDe(antes.xp) ? n : null,
    aves: listaAves.filter((a) => temAve(depois, a) && !temAve(antes, a)),
    itens: listaItens.filter((i) => temItem(depois, i) && !temItem(antes, i)),
  }
}

/** Troca de pássaro ou acessório; tocar no que já está em uso tira. Só vale o que já foi ganho. */
export function veste(p: Progresso, escolha: Ave | Item): Progresso {
  if (Object.hasOwn(AVES, escolha)) return temAve(p, escolha as Ave) ? { ...p, visual: { ...p.visual, ave: escolha as Ave } } : p
  const i = escolha as Item, { lugar } = dadosItem(i)
  return temItem(p, i) ? { ...p, visual: { ...p.visual, [lugar]: p.visual[lugar] === i ? '' : i } } : p
}
export function compraItem(p: Progresso, i: Item): Progresso {
  const preco = precoDe(i)
  if (!preco || temItem(p, i) || p.sementes < preco) return p
  return veste({ ...p, sementes: p.sementes - preco, comprados: [...p.comprados, i].sort() }, i)
}
