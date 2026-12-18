import { useState } from 'react'
import { codifica, limpaNome, ranking, type Cartao } from '../amigos'
import { Bento, Folha, Icone, plural } from '../pecas'
import { meuCartao, type Progresso } from '../progresso'

const cor = (id: string) => ['#f6c915', '#8fc9a3', '#e9a08f', '#a9cbe0', '#d3bfa9'][id.charCodeAt(0) % 5]
export const Avatar = ({ c }: { c: Pick<Cartao, 'id' | 'nome'> }) =>
  <span className="avatar" style={{ background: cor(c.id) }} aria-hidden="true">{[...c.nome][0]?.toUpperCase() ?? '?'}</span>

export function CampoNome({ nome, salva, botao }: { nome: string; salva: (n: string) => void; botao: string }) {
  const [texto, setTexto] = useState(nome)
  return (
    <form className="campo" onSubmit={(e) => { e.preventDefault(); const n = limpaNome(texto); if (n) salva(n) }}>
      <label htmlFor="nome">Como seus amigos te chamam?</label>
      <input id="nome" value={texto} maxLength={20} autoComplete="nickname" onChange={(e) => setTexto(e.target.value)} />
      <button className="principal" disabled={!limpaNome(texto)}>{botao}</button>
    </form>
  )
}

interface Props { p: Progresso; hoje: number; muda: (x: { nome?: string; amigos?: Cartao[] }) => void }
export function Amigos({ p, hoje, muda }: Props) {
  const [aviso, setAviso] = useState('')
  const [aberto, setAberto] = useState<Cartao | null>(null)
  const eu = meuCartao(p, hoje)

  const compartilha = async () => {
    const url = `${location.origin}${location.pathname}#amigo=${codifica(eu)}`
    const text = `${p.nome} te chamou para aprender cantos de pássaros no Whistle!`
    try {
      if (navigator.share) { await navigator.share({ title: 'Whistle', text, url }); setAviso('') }
      else { await navigator.clipboard.writeText(`${text} ${url}`); setAviso('Link copiado. Cole na conversa com seu amigo.') }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setAviso(`Não consegui compartilhar. Copie o link: ${url}`)
    }
  }

  if (!p.nome) {
    return (
      <div className="pagina">
        <h1>Amigos</h1>
        <div className="vazio"><Bento humor="canta" /><p>Escolha um nome para entrar no ranking da semana com seus amigos.</p></div>
        <CampoNome nome="" salva={(nome) => muda({ nome })} botao="Entrar no ranking" />
      </div>
    )
  }
  return (
    <div className="pagina">
      <h1>Ranking da semana</h1>
      <p className="apoio">Começa de novo toda segunda.</p>
      <ol className="ranking">
        {ranking(eu, p.amigos, hoje).map((c, i) => {
          const sou = c.id === p.id, idade = hoje - c.dia
          const linha = (
            <>
              <b>{i + 1}</b><Avatar c={c} />
              <span className="quem"><strong>{c.nome}{sou && ' (você)'}</strong>
                <small>{sou || idade <= 0 ? plural(c.sequencia, 'dia seguido', 'dias seguidos') : `placar de ${plural(idade, 'dia', 'dias')} atrás`}</small></span>
              <span className="valor">{c.xpSemana} XP</span>
            </>
          )
          return <li key={c.id} className={sou ? 'eu' : ''}>{sou ? <div>{linha}</div> : <button onClick={() => setAberto(c)}>{linha}</button>}</li>
        })}
      </ol>
      {!p.amigos.length && <p className="apoio">Só você por aqui. Chame alguém!</p>}
      <button className="principal" onClick={compartilha}>{p.amigos.length ? 'Enviar meu placar' : 'Convidar amigos'}</button>
      {aviso && <p className="aviso-ok" role="status">{aviso}</p>}
      <p className="apoio">O link leva seu nome e seu placar de hoje. Para atualizar o ranking de um amigo, mande o link de novo. Peça o dele também, para ele aparecer aqui.</p>

      {aberto && (
        <Folha titulo={aberto.nome} aoFechar={() => setAberto(null)}>
          <ul className="numeros">
            <li><Icone nome="raio" /><strong>{aberto.xp}</strong>XP total</li>
            <li><Icone nome="chama" /><strong>{aberto.sequencia}</strong>{aberto.sequencia === 1 ? 'dia seguido' : 'dias seguidos'}</li>
            <li><Icone nome="colecao" /><strong>{aberto.aves}</strong>{aberto.aves === 1 ? 'pássaro' : 'pássaros'}</li>
          </ul>
          <button className="secundario perigo" onClick={() => { muda({ amigos: p.amigos.filter((a) => a.id !== aberto.id) }); setAberto(null) }}>Remover do ranking</button>
        </Folha>
      )}
    </div>
  )
}
