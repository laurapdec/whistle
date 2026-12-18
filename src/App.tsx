import { useEffect, useState } from 'react'
import dados from './catalogo.json'
import { Licao } from './TelaLicao'
import { daRegiao, REGIOES, unidades, type Especie, type Regiao } from './licao'
import { diaDe, paraRevisar, proximaRevisao, sequenciaAtual, useProgresso } from './progresso'
import { Revisao } from './Revisao'
import { midia, para } from './som'

const catalogo = dados as Especie[]
const regioes = Object.entries(REGIOES) as [Regiao, string][]

export function App() {
  const { progresso, escolheRegiao, concluiLicao } = useProgresso()
  const { regiao, aves, xp } = progresso
  const [unidade, setUnidade] = useState<Especie[] | null>(null)
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const f = () => setHash(location.hash)
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])

  if (hash === '#revisar') return <Revisao catalogo={catalogo} />

  const especies = regiao ? daRegiao(catalogo, regiao) : []
  const sei = new Set(Object.keys(aves).map(Number))
  const hoje = diaDe()
  const dias = sequenciaAtual(progresso, hoje)
  const pendentes = paraRevisar(progresso, especies, hoje)
  const abre = (u: Especie[]) => { setUnidade(u); scrollTo(0, 0) }

  if (unidade) {
    const sai = () => { para(); setUnidade(null); scrollTo(0, 0) }
    return <Licao unidade={unidade} regiao={especies} conhecidas={sei} dias={dias} aoSair={sai} aoConcluir={concluiLicao} />
  }

  return (
    <main className="inicio">
      <header>
        <div className="barra">
          <p className="marca">Whistle</p>
          {xp > 0 && <p className="pontos"><span>{dias} {dias === 1 ? 'dia seguido' : 'dias seguidos'}</span><span>{xp} XP</span></p>}
        </div>
        <h1>Que pássaro é esse?</h1>
        <p className="sub">Aprenda a reconhecer as aves do Brasil pelo canto.</p>
      </header>

      <fieldset className="regioes">
        <legend>De onde são os pássaros?</legend>
        {regioes.map(([r, nome]) => (
          <label key={r}>
            <input type="radio" name="regiao" checked={regiao === r} onChange={() => escolheRegiao(r)} />
            <span>{nome}<small>{daRegiao(catalogo, r).length} aves</small></span>
          </label>
        ))}
      </fieldset>

      {regiao ? (
        <section aria-label={`Unidades: ${REGIOES[regiao]}`}>
          <p className="placar">Você já conhece {especies.filter((e) => sei.has(e.id)).length} de {especies.length}</p>
          {pendentes.length > 0 && (
            <button className="revisar" onClick={() => abre(proximaRevisao(pendentes))}>
              <span><strong>Revisar</strong>{pendentes.length === 1 ? '1 pássaro para ouvir de novo' : `${pendentes.length} pássaros para ouvir de novo`}</span>
              <span className="estado">Começar</span>
            </button>
          )}
          <ol className="trilha">
            {unidades(especies).map((u, i) => {
              const n = u.filter((e) => sei.has(e.id)).length
              const feita = n === u.length
              return (
                <li key={u[0].id}>
                  <button className="unidade" onClick={() => abre(u)}>
                    <span className="fotos" aria-hidden="true">
                      {u.slice(0, 3).map((e) => <img key={e.id} src={midia(e.foto.arquivo)} alt="" loading="lazy" />)}
                    </span>
                    <span className="texto">
                      <strong>Unidade {i + 1}</strong>
                      <small>{u.map((e) => e.nome).join(', ')}</small>
                    </span>
                    <span className={feita ? 'estado feita' : 'estado'}>{feita ? 'Rever' : n ? `${n}/${u.length}` : 'Começar'}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </section>
      ) : <p className="placar">Escolha uma região para ver as lições.</p>}

      <footer>Cantos, fotos e nomes: comunidade do iNaturalist. O crédito de cada um aparece na resposta.</footer>
    </main>
  )
}
