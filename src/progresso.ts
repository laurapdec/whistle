import { useState } from 'react'
import { REGIOES, type Regiao } from './licao'

interface Progresso { regiao: Regiao | null; conhecidas: number[] }
const CHAVE = 'whistle-progresso'

function le(): Progresso {
  try {
    const p = JSON.parse(localStorage.getItem(CHAVE) ?? '{}')
    return {
      regiao: typeof p.regiao === 'string' && Object.hasOwn(REGIOES, p.regiao) ? p.regiao : null,
      conhecidas: Array.isArray(p.conhecidas) ? p.conhecidas.filter(Number.isInteger) : [],
    }
  } catch {
    return { regiao: null, conhecidas: [] }
  }
}

export function useProgresso() {
  const [p, setP] = useState(le)
  const salva = (novo: Progresso) => {
    setP(novo)
    try { localStorage.setItem(CHAVE, JSON.stringify(novo)) } catch { /* modo privado: vale só nesta visita */ }
  }
  return {
    ...p,
    escolheRegiao: (regiao: Regiao) => salva({ ...p, regiao }),
    aprende: (ids: number[]) => salva({ ...p, conhecidas: [...new Set([...p.conhecidas, ...ids])] }),
  }
}
