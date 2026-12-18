export const REGIOES = {
  brasil: 'Brasil todo',
  norte: 'Norte',
  nordeste: 'Nordeste',
  'centro-oeste': 'Centro-Oeste',
  sudeste: 'Sudeste',
  sul: 'Sul',
} as const
export type Regiao = keyof typeof REGIOES

export interface Som { id: number; arquivo: string; credito: string; licenca: string; fonte: string; contraste: number }
export interface Especie {
  id: number
  nome: string
  cientifico: string
  freq: Partial<Record<Regiao, number>>
  foto: { arquivo: string; credito: string; licenca: string; fonte: string }
  sons: Som[]
}
export type Tipo = 'ouvir-nome' | 'ouvir-foto' | 'foto-canto'
export interface Opcao { especie: Especie; som: Som }
export type Passo =
  | { tipo: 'conhecer'; alvo: Opcao }
  | { tipo: Tipo; alvo: Opcao; opcoes: Opcao[] }
export type Exercicio = Extract<Passo, { opcoes: Opcao[] }>

type Sorteio = () => number
const TIPOS: Tipo[] = ['ouvir-nome', 'ouvir-foto', 'foto-canto']
const POR_UNIDADE = 5

export function embaralha<T>(itens: readonly T[], sorteio: Sorteio = Math.random): T[] {
  const a = [...itens]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(sorteio() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Espécies da região, das mais às menos observadas. */
export function daRegiao(catalogo: Especie[], regiao: Regiao): Especie[] {
  return catalogo.filter((e) => e.freq[regiao]).sort((a, b) => b.freq[regiao]! - a.freq[regiao]!)
}

export function unidades(especies: Especie[]): Especie[][] {
  const us: Especie[][] = []
  for (let i = 0; i < especies.length; i += POR_UNIDADE) us.push(especies.slice(i, i + POR_UNIDADE))
  // Uma sobra pequena entra na unidade anterior
  if (us.length > 1 && us.at(-1)!.length < 3) us.at(-2)!.push(...us.pop()!)
  return us
}

/**
 * Cada espécie aparece em dois exercícios de tipos diferentes; as novas são apresentadas antes.
 * `regiao` são as espécies da região: as alternativas erradas só saem daí.
 */
export function montaLicao(unidade: Especie[], regiao: Especie[], conhecidas: ReadonlySet<number>, sorteio: Sorteio = Math.random): Passo[] {
  const som = (e: Especie, n = Math.floor(sorteio() * e.sons.length)): Opcao => ({ especie: e, som: e.sons[n % e.sons.length] })
  const exercicio = (e: Especie, tipo: Tipo, n: number): Exercicio => {
    const daUnidade = embaralha(unidade.filter((x) => x.id !== e.id), sorteio)
    const resto = embaralha(regiao.filter((x) => x.id !== e.id && !daUnidade.includes(x)), sorteio)
    const erradas = [...daUnidade.slice(0, 2), ...resto, ...daUnidade.slice(2)].slice(0, 3)
    const alvo = som(e, n)
    return { tipo, alvo, opcoes: embaralha([alvo, ...erradas.map((x) => som(x))], sorteio) }
  }
  const ordem = embaralha(unidade, sorteio)
  const passos: Passo[] = []
  ordem.forEach((e, i) => {
    if (!conhecidas.has(e.id)) passos.push({ tipo: 'conhecer', alvo: som(e, 0) })
    passos.push(exercicio(e, TIPOS[i % 3], 0))
  })
  // Segunda rodada com outra gravação, para aprender o canto e não o arquivo
  embaralha(ordem.map((e, i) => exercicio(e, TIPOS[(i + 1) % 3], 1)), sorteio).forEach((p) => passos.push(p))
  return passos
}
