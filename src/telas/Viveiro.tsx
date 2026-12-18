import { useState } from 'react'
import { AVES, comoGanhar, dadosItem, listaAves, listaItens, nivelDe, precoDe, temAve, temItem, tituloDe, xpDoNivel, type Ave, type Item, type Lugar } from '../nivel'
import { Passaro } from '../passaros'
import { Barra, Folha, Icone, plural } from '../pecas'
import type { Progresso } from '../progresso'

/** Nível, título e quanto falta para o próximo. */
export function BarraNivel({ xp }: { xp: number }) {
  const n = nivelDe(xp), de = xpDoNivel(n), ate = xpDoNivel(n + 1)
  const premio = listaItens.find((i) => { const r = dadosItem(i).req; return 'nivel' in r && r.nivel === n + 1 })
  return (
    <div className="barra-nivel">
      <p><strong>Nível {n}</strong><span>{tituloDe(n)}</span></p>
      <Barra valor={xp - de} meta={ate - de} rotulo={`Progresso para o nível ${n + 1}`} />
      <small>Faltam {ate - xp} XP para o nível {n + 1}{premio && ` e ganhar: ${dadosItem(premio).nome.toLowerCase()}`}</small>
    </div>
  )
}

const ABAS = { aves: 'Pássaros', cabeca: 'Cabeça', rosto: 'Rosto', pescoco: 'Pescoço' }

export function Viveiro({ p, veste, compra }: { p: Progresso; veste: (x: Ave | Item) => void; compra: (i: Item) => void }) {
  const [aba, setAba] = useState<'aves' | Lugar>('aves')
  const [detalhe, setDetalhe] = useState<Ave | Item | null>(null)
  const ehAve = (x: Ave | Item): x is Ave => Object.hasOwn(AVES, x)
  const lista: (Ave | Item)[] = aba === 'aves' ? listaAves : listaItens.filter((i) => dadosItem(i).lugar === aba)
  const previa = (x: Ave | Item) => (ehAve(x) ? { ave: x, cabeca: '', rosto: '', pescoco: '' } as const : { ave: p.visual.ave, cabeca: '', rosto: '', pescoco: '', [dadosItem(x).lugar]: x } as typeof p.visual)
  const preco = detalhe && !ehAve(detalhe) ? precoDe(detalhe) : 0

  return (
    <section className="viveiro" aria-label="Meu pássaro">
      <div className="palco"><Passaro visual={p.visual} humor="canta" titulo={`Seu pássaro: ${AVES[p.visual.ave].nome}`} /></div>
      <BarraNivel xp={p.xp} />
      <div className="filtros" role="group" aria-label="O que mudar">
        {(Object.entries(ABAS) as [typeof aba, string][]).map(([a, nome]) => <button key={a} aria-pressed={aba === a} onClick={() => setAba(a)}>{nome}</button>)}
      </div>
      <ul className="guarda-roupa">
        {lista.map((x) => {
          const ave = ehAve(x), tem = ave ? temAve(p, x) : temItem(p, x)
          const usa = ave ? p.visual.ave === x : p.visual[dadosItem(x).lugar] === x
          return (
            <li key={x}>
              <button className={tem ? '' : 'falta'} aria-pressed={tem ? usa : undefined} onClick={() => (tem ? veste(x) : setDetalhe(x))}>
                <Passaro visual={previa(x)} corte={ave ? 'rosto' : 'inteiro'} />
                <span>{ave ? AVES[x].nome : dadosItem(x).nome}</span>
                <small>{usa ? 'Em uso' : tem ? 'Usar' : ave ? 'Aprenda o canto' : precoDe(x) ? <><Icone nome="semente" />{precoDe(x)}</> : comoGanhar(x)}</small>
                {!tem && <i className="tranca"><Icone nome="cadeado" /></i>}
              </button>
            </li>
          )
        })}
      </ul>
      {detalhe && (
        <Folha titulo={ehAve(detalhe) ? AVES[detalhe].nome : dadosItem(detalhe).nome} aoFechar={() => setDetalhe(null)}>
          <div className="palco"><Passaro visual={ehAve(detalhe) ? previa(detalhe) : { ...p.visual, [dadosItem(detalhe).lugar]: detalhe }} /></div>
          {ehAve(detalhe) ? <p>Aprenda o canto de {AVES[detalhe].nome} em uma lição para jogar com este pássaro.</p>
            : preco ? <p>Custa {preco} sementes. Você tem {p.sementes}.</p> : <p>Para ganhar: {comoGanhar(detalhe).toLowerCase()}.</p>}
          {preco > 0
            ? <button className="principal" disabled={p.sementes < preco} onClick={() => { compra(detalhe as Item); setDetalhe(null) }}>{p.sementes < preco ? `Faltam ${plural(preco - p.sementes, 'semente', 'sementes')}` : 'Comprar e usar'}</button>
            : <button className="principal" onClick={() => setDetalhe(null)}>Entendi</button>}
        </Folha>
      )}
    </section>
  )
}
