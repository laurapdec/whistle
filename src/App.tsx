import { useEffect, useState } from 'react'
import { decodifica, type Cartao } from './amigos'
import dados from './catalogo.json'
import { daRegiao, REGIOES, type Especie, type Regiao } from './licao'
import { Bento, curto, Folha, Icone, plural, type NomeIcone } from './pecas'
import { useProgresso } from './progresso'
import { Revisao } from './Revisao'
import { para } from './som'
import { TelaLicao } from './TelaLicao'
import { Amigos } from './telas/Amigos'
import { Aprender, type Aula } from './telas/Aprender'
import { Colecao } from './telas/Colecao'
import { Missoes } from './telas/Missoes'
import { Perfil } from './telas/Perfil'

const catalogo = dados as Especie[]
const regioes = Object.entries(REGIOES) as [Regiao, string][]
const ABAS = { aprender: 'Aprender', colecao: 'Coleção', missoes: 'Missões', amigos: 'Amigos', perfil: 'Perfil' } satisfies Partial<Record<NomeIcone, string>>
type Aba = keyof typeof ABAS
const leAba = (): Aba => { const h = location.hash.slice(1); return Object.hasOwn(ABAS, h) ? (h as Aba) : 'aprender' }

function Regioes({ atual, escolhe }: { atual: Regiao | null; escolhe: (r: Regiao) => void }) {
  return (
    <div className="regioes">
      {regioes.map(([r, nome]) => (
        <button key={r} aria-pressed={atual === r} onClick={() => escolhe(r)}>{nome}<small>{daRegiao(catalogo, r).length} pássaros</small></button>
      ))}
    </div>
  )
}

export function App() {
  const { p, hoje, muda, compra, adiciona, concluiLicao } = useProgresso()
  const [aba, setAba] = useState(leAba)
  const [curadoria, setCuradoria] = useState(location.hash === '#revisar')
  const [aula, setAula] = useState<Aula | null>(null)
  const [trocaRegiao, setTrocaRegiao] = useState(false)
  const [convite, setConvite] = useState<Cartao | 'invalido' | null>(null)

  useEffect(() => {
    const f = () => {
      if (location.hash.startsWith('#amigo=')) {
        setConvite(decodifica(location.hash.slice(7)) ?? 'invalido')
        history.replaceState(null, '', '#amigos')
      }
      setCuradoria(location.hash === '#revisar')
      setAba(leAba())
      // O botão voltar do celular sai da lição
      if (location.hash !== '#licao') { para(); setAula(null) }
    }
    f()
    addEventListener('popstate', f)
    return () => removeEventListener('popstate', f)
  }, [])

  const vai = (a: Aba) => { if (a !== aba) history.pushState(null, '', `#${a}`); setAba(a); scrollTo(0, 0) }
  if (curadoria) return <Revisao catalogo={catalogo} />

  if (!p.regiao) {
    return (
      <main className="boas-vindas">
        <Bento humor="canta" />
        <h1>Que pássaro é esse?</h1>
        <p>Aprenda a reconhecer as aves do Brasil pelo canto, em lições de poucos minutos.</p>
        <h2>De onde são os pássaros?</h2>
        <Regioes atual={null} escolhe={(regiao) => muda({ regiao })} />
      </main>
    )
  }

  const especies = daRegiao(catalogo, p.regiao)
  if (aula) {
    const sai = () => { para(); setAula(null); history.replaceState(null, '', '#aprender'); setAba('aprender'); scrollTo(0, 0) }
    return <TelaLicao aula={aula} regiao={especies} p={p} hoje={hoje} aoSair={sai} aoConcluir={concluiLicao} />
  }
  const comeca = (a: Aula) => { history.pushState(null, '', '#licao'); setAula(a); scrollTo(0, 0) }

  return (
    <>
      <header className="topo">
        <button className="regiao" onClick={() => setTrocaRegiao(true)} aria-label={`Região: ${REGIOES[p.regiao]}. Trocar`}>{REGIOES[p.regiao]}<Icone nome="baixo" /></button>
        <button className={`medida${p.ultimoDia === hoje ? '' : ' apagada'}`} onClick={() => vai('missoes')} aria-label={plural(p.sequencia, 'dia seguido', 'dias seguidos')}><Icone nome="chama" />{curto(p.sequencia)}</button>
        <button className="medida" onClick={() => vai('missoes')} aria-label={plural(p.sementes, 'semente', 'sementes')}><Icone nome="semente" />{curto(p.sementes)}</button>
        <button className="medida" onClick={() => vai('perfil')} aria-label={`${p.xp} XP`}><Icone nome="raio" />{curto(p.xp)} XP</button>
      </header>
      <main>
        {aba === 'aprender' && <Aprender p={p} hoje={hoje} especies={especies} comeca={comeca} />}
        {aba === 'colecao' && <Colecao p={p} especies={especies} />}
        {aba === 'missoes' && <Missoes p={p} hoje={hoje} compra={compra} />}
        {aba === 'amigos' && <Amigos p={p} hoje={hoje} muda={muda} />}
        {aba === 'perfil' && <Perfil p={p} muda={muda} />}
      </main>
      <nav className="abas" aria-label="Páginas">
        {(Object.entries(ABAS) as [Aba, string][]).map(([a, nome]) => (
          <button key={a} aria-current={a === aba ? 'page' : undefined} onClick={() => vai(a)}><Icone nome={a} />{nome}</button>
        ))}
      </nav>

      {trocaRegiao && (
        <Folha titulo="De onde são os pássaros?" aoFechar={() => setTrocaRegiao(false)}>
          <Regioes atual={p.regiao} escolhe={(regiao) => { muda({ regiao }); setTrocaRegiao(false); vai('aprender') }} />
          <p className="apoio">O que você já aprendeu vale em todas as regiões.</p>
        </Folha>
      )}
      {convite && (
        <Folha titulo={convite === 'invalido' ? 'Convite com problema' : convite.id === p.id ? 'Este link é seu' : `Adicionar ${convite.nome}?`} aoFechar={() => setConvite(null)}>
          {convite === 'invalido' ? <p>Este link está incompleto. Peça para seu amigo mandar de novo.</p>
            : convite.id === p.id ? <p>Mande para um amigo: ao abrir, ele te adiciona no ranking dele.</p>
            : <p>{convite.nome} fez {convite.xpSemana} XP nesta semana e conhece {plural(convite.aves, 'pássaro', 'pássaros')}.</p>}
          {convite !== 'invalido' && convite.id !== p.id
            ? <button className="principal" onClick={() => { adiciona(convite); setConvite(null); vai('amigos') }}>Adicionar ao ranking</button>
            : <button className="principal" onClick={() => setConvite(null)}>Entendi</button>}
        </Folha>
      )}
    </>
  )
}
