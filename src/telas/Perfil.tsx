import { useState } from 'react'
import { Folha, Icone } from '../pecas'
import type { Progresso } from '../progresso'
import { Avatar, CampoNome } from './Amigos'

export function Perfil({ p, muda }: { p: Progresso; muda: (x: { nome?: string; efeitos?: boolean }) => void }) {
  const [edita, setEdita] = useState(false)
  return (
    <div className="pagina">
      <div className="cabeca">
        <Avatar c={p} />
        <div><h1>{p.nome || 'Seu perfil'}</h1><button className="texto" onClick={() => setEdita(true)}>{p.nome ? 'Mudar nome' : 'Escolher nome'}</button></div>
      </div>
      <h2>Números</h2>
      <ul className="numeros">
        <li><Icone nome="raio" /><strong>{p.xp}</strong>XP total</li>
        <li><Icone nome="chama" /><strong>{p.sequencia}</strong>{p.sequencia === 1 ? 'dia seguido' : 'dias seguidos'}</li>
        <li><Icone nome="trofeu" /><strong>{p.recorde}</strong>recorde de dias</li>
        <li><Icone nome="colecao" /><strong>{Object.keys(p.aves).length}</strong>pássaros conhecidos</li>
      </ul>
      <h2>Ajustes</h2>
      <label className="chave"><span>Sons de acerto e erro</span><input type="checkbox" role="switch" checked={p.efeitos} onChange={(e) => muda({ efeitos: e.target.checked })} /></label>
      <p className="apoio">Seu progresso fica guardado só neste navegador. Se você limpar os dados dele ou trocar de aparelho, começa de novo.</p>
      <p className="apoio">Cantos, fotos e nomes vêm da comunidade do iNaturalist, sob licenças Creative Commons. O crédito de cada um aparece junto da resposta.</p>
      {edita && <Folha titulo="Seu nome" aoFechar={() => setEdita(false)}><CampoNome nome={p.nome} botao="Salvar" salva={(nome) => { muda({ nome }); setEdita(false) }} /></Folha>}
    </div>
  )
}
