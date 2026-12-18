import { useEffect, useRef, useState } from 'react'
import { montaLicao, type Especie, type Exercicio, type Opcao, type Passo } from './licao'
import { xpDaLicao, type Resultado } from './progresso'
import { midia, para, toca, useSom } from './som'

const PERGUNTA = {
  'ouvir-nome': 'Quem está cantando?',
  'ouvir-foto': 'Qual destes está cantando?',
  'foto-canto': 'Qual é o canto deste pássaro?',
}

function Tocar({ arquivo, texto, grande }: { arquivo: string; texto: string; grande?: boolean }) {
  const tocando = useSom().arquivo === arquivo
  return (
    <button className={`tocar${grande ? ' grande' : ''}${tocando ? ' tocando' : ''}`} onClick={() => (tocando ? para() : toca(arquivo))}>
      <Ondas />{tocando ? 'Parar' : texto}
    </button>
  )
}
const Ondas = () => <span className="ondas" aria-hidden="true"><i /><i /><i /><i /><i /></span>

function Credito({ o }: { o: Opcao }) {
  return (
    <p className="credito">
      Foto: <a href={o.especie.foto.fonte} target="_blank" rel="noreferrer">{o.especie.foto.credito}</a>.{' '}
      Canto: <a href={o.som.fonte} target="_blank" rel="noreferrer">{o.som.credito}</a>. Áudio cortado e foto redimensionada.
    </p>
  )
}

/** Foto grande, nome e canto: aparece ao conhecer um pássaro e em toda resposta. */
function Ficha({ o }: { o: Opcao }) {
  return (
    <figure className="ficha">
      <img src={midia(o.especie.foto.arquivo)} alt={`Foto de ${o.especie.nome}`} />
      <figcaption><strong>{o.especie.nome}</strong><em>{o.especie.cientifico}</em></figcaption>
    </figure>
  )
}

interface Props { unidade: Especie[]; regiao: Especie[]; conhecidas: ReadonlySet<number>; dias: number; aoConcluir: (r: Resultado) => void; aoSair: () => void }

export function Licao({ unidade, regiao, conhecidas, dias, aoConcluir, aoSair }: Props) {
  const [passos, setPassos] = useState<Passo[]>(() => montaLicao(unidade, regiao, conhecidas))
  const [i, setI] = useState(0)
  const [acertos, setAcertos] = useState(0)
  const [erradas, setErradas] = useState<ReadonlySet<number>>(new Set())
  const [total] = useState(() => passos.filter((p) => p.tipo !== 'conhecer').length)
  const [primeiros] = useState(passos.length)
  const som = useSom()

  // Deixa as fotos prontas para a resposta aparecer na hora
  useEffect(() => {
    const fotos = new Set(passos.flatMap((p) => ('opcoes' in p ? p.opcoes : [p.alvo]).map((o) => o.especie.foto.arquivo)))
    fotos.forEach((f) => { new Image().src = midia(f) })
  }, [passos])

  const passo = passos[i]
  const avanca = () => {
    para()
    if (i + 1 === passos.length) aoConcluir({ ids: unidade.map((e) => e.id), erradas, acertos })
    setI(i + 1)
    scrollTo(0, 0)
  }
  const responde = (certo: boolean) => {
    if (certo) { if (i < primeiros) setAcertos((n) => n + 1) }
    else {
      setPassos((ps) => [...ps, passo]) // volta no fim da lição
      setErradas((s) => new Set(s).add(passo.alvo.especie.id))
    }
  }

  if (!passo) {
    return (
      <main className="licao fim">
        <h1>Lição concluída!</h1>
        <p>Você acertou {acertos} de {total} de primeira.</p>
        <dl className="ganhos">
          <div><dt>XP</dt><dd>+{xpDaLicao(acertos)}</dd></div>
          <div><dt>{dias === 1 ? 'Dia seguido' : 'Dias seguidos'}</dt><dd>{dias}</dd></div>
        </dl>
        <ul className="album">
          {unidade.map((e) => <li key={e.id}><img src={midia(e.foto.arquivo)} alt="" /><span>{e.nome}</span></li>)}
        </ul>
        <button className="principal" onClick={aoSair}>Voltar às unidades</button>
      </main>
    )
  }
  return (
    <main className="licao">
      <div className="topo">
        <button className="sair" onClick={aoSair} aria-label="Sair da lição">✕</button>
        <progress value={i} max={passos.length} aria-label="Progresso da lição" />
      </div>
      {som.erro && <p className="aviso" role="alert">Não consegui tocar este canto. Confira a conexão e tente de novo.</p>}
      {passo.tipo === 'conhecer'
        ? <Conhecer key={i} o={passo.alvo} avanca={avanca} />
        : <Pergunta key={i} p={passo} repete={i >= primeiros} responde={responde} avanca={avanca} />}
    </main>
  )
}

function Titulo({ children }: { children: string }) {
  const ref = useRef<HTMLHeadingElement>(null)
  useEffect(() => ref.current?.focus({ preventScroll: true }), [])
  return <h1 ref={ref} tabIndex={-1}>{children}</h1>
}

function Conhecer({ o, avanca }: { o: Opcao; avanca: () => void }) {
  useEffect(() => toca(o.som.arquivo), [o])
  return (
    <>
      <Titulo>Conheça este canto</Titulo>
      <Ficha o={o} />
      <Tocar arquivo={o.som.arquivo} texto="Ouvir de novo" />
      <Credito o={o} />
      <div className="rodape"><button className="principal" onClick={avanca}>Continuar</button></div>
    </>
  )
}

function Pergunta({ p, repete, responde, avanca }: { p: Exercicio; repete: boolean; responde: (certo: boolean) => void; avanca: () => void }) {
  const [escolha, setEscolha] = useState<Opcao | null>(null)
  const [respondida, setRespondida] = useState(false)
  const resposta = useRef<HTMLElement>(null)
  const { arquivo } = useSom()
  const certo = escolha?.especie.id === p.alvo.especie.id

  useEffect(() => { if (p.tipo !== 'foto-canto') toca(p.alvo.som.arquivo) }, [p])
  useEffect(() => { if (respondida) { scrollTo(0, 0); resposta.current?.focus({ preventScroll: true }) } }, [respondida])

  if (respondida && escolha) {
    return (
      <section ref={resposta} tabIndex={-1} className={`resposta ${certo ? 'certa' : 'errada'}`} aria-label="Resposta">
        <h1>{certo ? 'Isso mesmo!' : `Era ${p.alvo.especie.nome}`}</h1>
        <Ficha o={p.alvo} />
        {certo ? <Tocar arquivo={p.alvo.som.arquivo} texto="Ouvir de novo" /> : (
          <div className="comparar">
            <p>Compare os dois cantos:</p>
            <Tocar arquivo={p.alvo.som.arquivo} texto={p.alvo.especie.nome} />
            <div className="outro">
              <img src={midia(escolha.especie.foto.arquivo)} alt={`Foto de ${escolha.especie.nome}`} />
              <Tocar arquivo={escolha.som.arquivo} texto={`${escolha.especie.nome} (sua escolha)`} />
            </div>
          </div>
        )}
        <Credito o={p.alvo} />
        {!certo && <Credito o={escolha} />}
        <div className="rodape"><button className="principal" onClick={avanca}>Continuar</button></div>
      </section>
    )
  }

  const verifica = () => { para(); setRespondida(true); responde(certo) }
  return (
    <>
      {repete && <p className="repete">Mais uma chance</p>}
      <Titulo>{PERGUNTA[p.tipo]}</Titulo>
      {p.tipo === 'foto-canto' ? <Ficha o={p.alvo} /> : <Tocar grande arquivo={p.alvo.som.arquivo} texto="Ouvir o canto" />}
      <div className={`opcoes ${p.tipo}`} role="group" aria-label="Opções">
        {p.opcoes.map((o, n) => (
          <button key={o.especie.id} className={arquivo === o.som.arquivo && p.tipo === 'foto-canto' ? 'tocando' : ''} aria-pressed={escolha === o}
            onClick={() => { setEscolha(o); if (p.tipo === 'foto-canto') toca(o.som.arquivo) }}>
            {p.tipo === 'ouvir-nome' && o.especie.nome}
            {p.tipo === 'ouvir-foto' && <img src={midia(o.especie.foto.arquivo)} alt={`Pássaro ${n + 1}`} />}
            {p.tipo === 'foto-canto' && <><Ondas />Canto {n + 1}</>}
          </button>
        ))}
      </div>
      <div className="rodape"><button className="principal" disabled={!escolha} onClick={verifica}>Verificar</button></div>
    </>
  )
}
