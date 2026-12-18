import { useState } from 'react'
import { REGIOES, type Especie, type Regiao } from './licao'

/** caixa: quanto maior, mais bem aprendido. vence: dia em que o pássaro volta para revisão. */
interface Ave { caixa: number; vence: number }
export interface Progresso {
  regiao: Regiao | null
  xp: number
  sequencia: number
  ultimoDia: number
  aves: Record<number, Ave>
}
export interface Resultado { ids: number[]; erradas: ReadonlySet<number>; acertos: number }

const CHAVE = 'whistle-progresso'
const INTERVALOS = [1, 2, 4, 8, 16, 32] // dias até a próxima revisão, por caixa
const POR_REVISAO = 5

/** Número do dia no fuso de quem joga. */
export const diaDe = (d = new Date()) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5

export const xpDaLicao = (acertos: number) => 10 + 2 * acertos

export function interpreta(texto: string | null, hoje: number): Progresso {
  let p: Record<string, unknown> = {}
  try { const j = JSON.parse(texto ?? '{}'); if (j && typeof j === 'object') p = j } catch { /* dado estragado: começa do zero */ }
  const num = (v: unknown) => (Number.isInteger(v) && (v as number) > 0 ? (v as number) : 0)
  const aves: Record<number, Ave> = {}
  // Formato da primeira versão: só a lista de conhecidas
  if (Array.isArray(p.conhecidas)) for (const id of p.conhecidas) if (Number.isInteger(id)) aves[id] = { caixa: 0, vence: hoje }
  if (p.aves && typeof p.aves === 'object') {
    for (const [id, a] of Object.entries(p.aves as Record<string, Partial<Ave> | null>)) {
      if (num(Number(id))) aves[Number(id)] = { caixa: Math.min(num(a?.caixa), INTERVALOS.length - 1), vence: num(a?.vence) }
    }
  }
  return {
    regiao: typeof p.regiao === 'string' && Object.hasOwn(REGIOES, p.regiao) ? (p.regiao as Regiao) : null,
    xp: num(p.xp), sequencia: num(p.sequencia), ultimoDia: num(p.ultimoDia), aves,
  }
}

export function conclui(p: Progresso, { ids, erradas, acertos }: Resultado, hoje: number): Progresso {
  const aves = { ...p.aves }
  for (const id of ids) {
    const a = aves[id]
    if (erradas.has(id)) aves[id] = { caixa: 0, vence: hoje + INTERVALOS[0] }
    else if (!a) aves[id] = { caixa: 1, vence: hoje + INTERVALOS[1] }
    else if (a.vence <= hoje) {
      const caixa = Math.min(a.caixa + 1, INTERVALOS.length - 1)
      aves[id] = { caixa, vence: hoje + INTERVALOS[caixa] }
    } // repetir a lição antes da hora não adianta a revisão
  }
  const sequencia = p.ultimoDia === hoje ? p.sequencia : p.ultimoDia === hoje - 1 ? p.sequencia + 1 : 1
  return { ...p, aves, sequencia, ultimoDia: hoje, xp: p.xp + xpDaLicao(acertos) }
}

/** A sequência continua viva até o fim do dia seguinte. */
export const sequenciaAtual = (p: Progresso, hoje: number) => (p.ultimoDia >= hoje - 1 ? p.sequencia : 0)

/** Pássaros a revisar: primeiro os menos firmes, depois os que esperam há mais tempo. */
export function paraRevisar(p: Progresso, especies: Especie[], hoje: number): Especie[] {
  return especies.filter((e) => p.aves[e.id]?.vence <= hoje)
    .sort((a, b) => p.aves[a.id].caixa - p.aves[b.id].caixa || p.aves[a.id].vence - p.aves[b.id].vence)
}
export const proximaRevisao = (pendentes: Especie[]) => pendentes.slice(0, POR_REVISAO)

export function useProgresso() {
  const [p, setP] = useState(() => {
    let texto: string | null = null
    try { texto = localStorage.getItem(CHAVE) } catch { /* armazenamento bloqueado */ }
    return interpreta(texto, diaDe())
  })
  const salva = (novo: Progresso) => {
    setP(novo)
    try { localStorage.setItem(CHAVE, JSON.stringify(novo)) } catch { /* modo privado: vale só nesta visita */ }
  }
  return {
    progresso: p,
    escolheRegiao: (regiao: Regiao) => salva({ ...p, regiao }),
    concluiLicao: (r: Resultado) => salva(conclui(p, r, diaDe())),
  }
}
