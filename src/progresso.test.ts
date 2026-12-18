import { describe, expect, it } from 'vitest'
import type { Especie } from './licao'
import { conclui, diaDe, interpreta, paraRevisar, sequenciaAtual } from './progresso'

const HOJE = 20000
const zero = interpreta(null, HOJE)
const ok = (ids: number[], erradas: number[] = [], acertos = 0) => ({ ids, erradas: new Set(erradas), acertos })
const esp = (id: number) => ({ id }) as Especie

describe('progresso', () => {
  it('migra a primeira versão sem perder os pássaros conhecidos', () => {
    const p = interpreta('{"regiao":"sul","conhecidas":[7,9]}', HOJE)
    expect(p.regiao).toBe('sul')
    expect(paraRevisar(p, [esp(7), esp(8), esp(9)], HOJE).map((e) => e.id)).toEqual([7, 9])
  })
  it('aguenta dados estragados e relê o que salvou', () => {
    for (const t of ['x', 'null', '[]', '{"aves":{"a":1,"3":null},"xp":"9","regiao":"toString"}']) {
      expect(interpreta(t, HOJE)).toMatchObject({ regiao: null, xp: 0 })
    }
    const p = conclui(zero, ok([1, 2], [2], 3), HOJE)
    expect(interpreta(JSON.stringify(p), HOJE)).toEqual(p)
  })
  it('soma XP com bônus por acerto de primeira', () => {
    expect(conclui(zero, ok([1], [], 9), HOJE).xp).toBe(28)
  })
  it('conta dias seguidos, uma vez por dia, e zera ao pular um dia', () => {
    let p = conclui(zero, ok([1]), HOJE)
    p = conclui(p, ok([1]), HOJE)
    expect(sequenciaAtual(p, HOJE)).toBe(1)
    p = conclui(p, ok([1]), HOJE + 1)
    expect(sequenciaAtual(p, HOJE + 2)).toBe(2)
    expect(sequenciaAtual(p, HOJE + 3)).toBe(0)
    expect(conclui(p, ok([1]), HOJE + 3).sequencia).toBe(1)
  })
  it('espaça os acertos, traz os erros de volta amanhã e não premia repetição adiantada', () => {
    let p = conclui(zero, ok([1, 2], [2]), HOJE)
    expect([p.aves[1].vence, p.aves[2].vence]).toEqual([HOJE + 2, HOJE + 1])
    expect(conclui(p, ok([1]), HOJE).aves[1]).toEqual(p.aves[1])
    expect(paraRevisar(p, [esp(1), esp(2)], HOJE + 5).map((e) => e.id)).toEqual([2, 1])
    for (let d = HOJE, i = 0; i < 9; i++) { d = p.aves[1].vence; p = conclui(p, ok([1]), d); expect(p.aves[1].vence).toBeGreaterThan(d) }
    expect(p.aves[1].caixa).toBe(5)
  })
  it('usa o dia local', () => {
    expect(diaDe(new Date(2026, 11, 18, 23, 59))).toBe(diaDe(new Date(2026, 11, 18, 0, 1)))
    expect(diaDe(new Date(2026, 11, 19))).toBe(diaDe(new Date(2026, 11, 18)) + 1)
  })
})
