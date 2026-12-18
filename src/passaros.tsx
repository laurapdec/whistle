import { useId, type ReactNode } from 'react'
import { VISUAL, type Ave, type Item, type Visual } from './nivel'

type Humor = 'feliz' | 'canta'
interface Desenho {
  corpo: string; barriga: string; asa: string; cabeca: string
  /** Manchas da cabeça, cortadas no contorno dela */
  rosto?: ReactNode
  /** Topete, atrás da cabeça; some quando há chapéu */
  topete?: ReactNode
  peito?: ReactNode
  bico: 'curto' | 'longo' | 'gancho'
  corBico: string
  olho?: string
  pe?: string
}
const PRETO = '#231d18'
const DESENHOS: Record<Ave, Desenho> = {
  bento: {
    corpo: '#7a5d45', barriga: '#f6c915', asa: '#59432f', cabeca: '#fff', bico: 'curto', corBico: '#8a7768',
    rosto: <><rect x="28" y="8" width="64" height="17" fill={PRETO} /><path d="M28 34q32-7 64 0v18q-32 9-64 0z" fill={PRETO} /><path d="M50 12q10-5 20 0l-3 6q-7 3-14 0z" fill="#f6c915" /></>,
  },
  canario: {
    corpo: '#d9b516', barriga: '#ffdf3d', asa: '#a38f2a', cabeca: '#ffd91f', bico: 'curto', corBico: '#b08d6a',
    rosto: <ellipse cx="60" cy="14" rx="27" ry="15" fill="#f2792b" />,
  },
  joao: {
    corpo: '#b5713d', barriga: '#e3b98d', asa: '#8f5227', cabeca: '#b96f3a', bico: 'curto', corBico: '#6b5140',
    rosto: <><ellipse cx="60" cy="70" rx="23" ry="15" fill="#fff3e2" /><path d="M32 33q12-8 22 0M66 33q10-8 22 0" stroke="#f0cfa8" strokeWidth="5" fill="none" strokeLinecap="round" /></>,
  },
  sabia: {
    corpo: '#7d756b', barriga: '#e8782b', asa: '#5f5850', cabeca: '#857c71', bico: 'curto', corBico: '#d9b62f',
    rosto: <><ellipse cx="60" cy="70" rx="20" ry="13" fill="#efe6d8" /><path d="M53 60v12M60 62v12M67 60v12" stroke="#857c71" strokeWidth="2.500" /></>,
  },
  quero: {
    corpo: '#97928b', barriga: '#fff', asa: '#6d7a5c', cabeca: '#a9a49c', bico: 'curto', corBico: '#e0604d', olho: '#c62f2a', pe: '#c9564a',
    peito: <path d="M30 70q30 18 60 0l4 12q-34 22-68 0z" fill={PRETO} />,
    rosto: <><path d="M48 8h24l-4 24q-8 6-16 0z" fill={PRETO} /><ellipse cx="60" cy="70" rx="13" ry="18" fill={PRETO} /></>,
    topete: <path d="M62 16q16-8 24-24-4 22-14 30zM56 16q10-12 12-26 2 18-4 28z" fill={PRETO} />,
  },
  tucano: {
    corpo: '#2b2622', barriga: '#3a332d', asa: '#14110e', cabeca: '#2b2622', bico: 'longo', corBico: '#f58a1f',
    peito: <ellipse cx="60" cy="70" rx="25" ry="20" fill="#fff" />,
    rosto: <><ellipse cx="60" cy="66" rx="27" ry="24" fill="#fff" /><circle cx="46" cy="42" r="12" fill="#f58a1f" /><circle cx="74" cy="42" r="12" fill="#f58a1f" /><circle cx="46" cy="42" r="8.500" fill="#2f6fc0" /><circle cx="74" cy="42" r="8.500" fill="#2f6fc0" /></>,
  },
  arara: {
    corpo: '#1f7fc4', barriga: '#f9b912', asa: '#145c94', cabeca: '#2a8fd6', bico: 'gancho', corBico: '#2b2622',
    rosto: <><path d="M28 6h64v18q-32-8-64 0z" fill="#5aa84a" /><ellipse cx="44" cy="46" rx="16" ry="15" fill="#fff" /><ellipse cx="76" cy="46" rx="16" ry="15" fill="#fff" /><path d="M33 54h14M36 58h12M73 54h14M72 58h12" stroke={PRETO} strokeWidth="1.600" /><path d="M36 66q24 12 48 0v12H36z" fill={PRETO} /></>,
  },
  periquito: {
    corpo: '#4fae3d', barriga: '#8fd45a', asa: '#2f7f35', cabeca: '#5fbf47', bico: 'gancho', corBico: '#e3b48c',
    rosto: <ellipse cx="60" cy="13" rx="22" ry="11" fill="#86d35c" />,
  },
  gralha: {
    corpo: '#2c66c4', barriga: '#4a86de', asa: '#1c468f', cabeca: '#1d1b22', bico: 'curto', corBico: '#5a5560',
    topete: <path d="M46 16q-2-16 6-24 0 10 5 14 2-12 10-17-1 12 2 17 5-8 10-9-2 14-7 21z" fill="#1d1b22" />,
  },
  tangara: {
    corpo: '#2f7fd1', barriga: '#5aa5ee', asa: PRETO, cabeca: PRETO, bico: 'curto', corBico: '#a08a78',
    rosto: <ellipse cx="60" cy="13" rx="25" ry="14" fill="#e2402b" />,
  },
  soldadinho: {
    corpo: '#2b2622', barriga: '#453d36', asa: '#14110e', cabeca: '#2b2622', bico: 'curto', corBico: '#8a7768',
    rosto: <path d="M28 4h64v18q-18 2-24 12-8 8-16 0-6-10-24-12z" fill="#dd2c24" />,
    topete: <path d="M36 24q4-26 24-34 20 8 24 34z" fill="#dd2c24" />,
  },
  cabure: {
    corpo: '#8c623f', barriga: '#f5e8d3', asa: '#6b472b', cabeca: '#966b46', bico: 'gancho', corBico: '#d8c04a', olho: '#f6c915',
    peito: <path d="M44 84v9M52 90v10M60 84v9M68 90v10M76 84v9M60 99v8" stroke="#8c623f" strokeWidth="4" strokeLinecap="round" />,
    rosto: <><path d="M58 40Q44 22 30 32M62 40q14-18 28-8" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" /><circle cx="50" cy="18" r="1.800" fill="#fff" /><circle cx="60" cy="15" r="1.800" fill="#fff" /><circle cx="70" cy="18" r="1.800" fill="#fff" /><ellipse cx="60" cy="70" rx="18" ry="9" fill="#fff" /></>,
  },
}

function Bico({ d, humor }: { d: Desenho; humor: Humor }) {
  const aberto = humor === 'canta'
  if (d.bico === 'longo') {
    return <><path d="M50 48q10-9 20 0 5 22-5 39-5 6-9-1-9-18-6-38z" fill={d.corBico} /><path d="M54 76q6 4 13 1-1 6-3 10-4 5-8-1z" fill={PRETO} /><path d="M60 50q3 14 0 30" stroke="#c9620c" strokeWidth="2" fill="none" /></>
  }
  if (d.bico === 'gancho') {
    return <><path d="M50 48q10-8 20 0 2 9-6 13-1 6-4 7-3-1-4-7-8-4-6-13z" fill={d.corBico} />{aberto && <path d="M54 66q6 7 12 0l-2 6q-4 3-8 0z" fill={d.corBico} />}</>
  }
  return aberto
    ? <><path d="M51 49l9-6 9 6-9 2z" fill={d.corBico} /><path d="M52 52l8 12 8-12-8 2z" fill={d.corBico} /></>
    : <path d="M51 49l9-5 9 5-9 11z" fill={d.corBico} />
}

const PESCOCO: Partial<Record<Item, ReactNode>> = {
  laco: <><path d="M60 80L41 70v21zM60 80l19-10v21z" fill="#c8372d" /><circle cx="60" cy="80" r="5.500" fill="#95231b" /></>,
  cachecol: <><path d="M72 80l12 4-3 27-13-3z" fill="#1c6a9c" /><path d="M31 64q29 22 58 0l3 11q-32 24-64 0z" fill="#2f8fc8" /><path d="M42 72l-2 11M54 77l-1 11M67 77l1 11M79 72l2 11M70 95l12 2" stroke="#fff" strokeWidth="3" /></>,
  binoculo: <><path d="M36 66q4 18 14 24M84 66q-4 18-14 24" stroke="#4a3a2c" strokeWidth="3" fill="none" /><rect x="43" y="85" width="15" height="21" rx="4" fill="#3b4a3d" /><rect x="62" y="85" width="15" height="21" rx="4" fill="#3b4a3d" /><path d="M56 91h8v7h-8z" fill="#222c24" /><ellipse cx="50.500" cy="105" rx="6.500" ry="4" fill="#9fd0e6" /><ellipse cx="69.500" cy="105" rx="6.500" ry="4" fill="#9fd0e6" /></>,
  lenco: <><path d="M32 65q28 20 56 0l2 8-30 32-30-32z" fill="#e8681a" /><path d="M60 98q-9-7-3-16 1 5 4 5-1-6 3-9 8 12-4 20z" fill="#ffd24a" /></>,
  medalha: <><path d="M38 66l17 28h10l17-28-9 5-13 16-13-16z" fill="#23804a" /><circle cx="60" cy="97" r="11" fill="#f6c915" stroke="#c99a00" strokeWidth="2.500" /><path d="M60 90l2.200 4.500 5 .7-3.600 3.500.9 5-4.500-2.400-4.500 2.400.9-5-3.600-3.500 5-.7z" fill="#c99a00" /></>,
}
const ROSTO: Partial<Record<Item, ReactNode>> = {
  oculos: <g fill="none" stroke="#8c2f1f" strokeWidth="3.500"><circle cx="46" cy="42" r="11.500" fill="#fff" fillOpacity=".18" /><circle cx="74" cy="42" r="11.500" fill="#fff" fillOpacity=".18" /><path d="M57.500 41q2.500-2 5 0M34.500 40l-5-3M85.500 40l5-3" /></g>,
  escuros: <><path d="M31 34h26q3 0 3 3 0-3 3-3h26l-2 12q-3 9-12 9-10 0-12-12h-6q-2 12-12 12-9 0-12-9z" fill="#15120f" stroke="#4a443d" strokeWidth="1.500" /><path d="M38 38l8 0-6 9zM67 38h8l-6 9z" fill="#fff" opacity=".35" /></>,
}
const CABECA: Partial<Record<Item, ReactNode>> = {
  bone: <><path d="M30 27Q31 0 60 0t30 27q-30-9-60 0z" fill="#23804a" /><path d="M54 22q34-7 54 8-26 3-54-2z" fill="#17603a" /><circle cx="60" cy="1" r="3.500" fill="#17603a" /><path d="M60 3v18" stroke="#17603a" strokeWidth="1.800" /></>,
  palha: <><ellipse cx="60" cy="20" rx="50" ry="9" fill="#d9ab55" /><path d="M34 19q2-28 26-28t26 28q-26 8-52 0z" fill="#ecc573" /><path d="M34 13q26 8 52 0v7q-26 8-52 0z" fill="#b8392a" /></>,
  coroa: <><path d="M36 20l-5-28 16 13L60-14l13 19 16-13-5 28q-24-7-48 0z" fill="#f6c915" stroke="#c99a00" strokeWidth="2" strokeLinejoin="round" /><circle cx="60" cy="8" r="4" fill="#c8372d" /><circle cx="45" cy="11" r="3" fill="#2f8fc8" /><circle cx="75" cy="11" r="3" fill="#2f8fc8" /></>,
  cartola: <><path d="M38-20h44l-3 37H41z" fill="#2a2530" /><path d="M40 5h40l-1 11H41z" fill="#c8372d" /><ellipse cx="60" cy="18" rx="37" ry="7" fill="#1c1822" /></>,
  flor: <g transform="translate(84 18)"><g fill="#e8589a"><circle cy="-9" r="7" /><circle cx="8.500" cy="-3" r="7" /><circle cx="5" cy="7" r="7" /><circle cx="-5" cy="7" r="7" /><circle cx="-8.500" cy="-3" r="7" /></g><circle r="5.500" fill="#f6c915" /></g>,
  fones: <><path d="M27 42Q26 2 60 2t33 40" stroke="#3b3547" strokeWidth="6" fill="none" /><rect x="19" y="32" width="14" height="24" rx="7" fill="#e8681a" /><rect x="87" y="32" width="14" height="24" rx="7" fill="#e8681a" /></>,
  explorador: <><ellipse cx="60" cy="21" rx="43" ry="9" fill="#a98c5b" /><path d="M33 20q0-30 27-30t27 30q-27 8-54 0z" fill="#cdb07a" /><path d="M33 13q27 8 54 0v6q-27 9-54 0z" fill="#6b5433" /><path d="M60-10v22" stroke="#a98c5b" strokeWidth="2" /></>,
}

interface Props { visual?: Visual; humor?: Humor; className?: string; /** `rosto` mostra só a cabeça, para ícones */ corte?: 'inteiro' | 'rosto'; titulo?: string }
export function Passaro({ visual = VISUAL, humor = 'feliz', className = '', corte = 'inteiro', titulo }: Props) {
  const id = useId(), d = DESENHOS[visual.ave]
  return (
    <svg className={`passaro ${className}`} data-ave={visual.ave} viewBox={corte === 'rosto' ? '12 -18 96 96' : '0 -22 120 150'} {...(titulo ? { role: 'img', 'aria-label': titulo } : { 'aria-hidden': true })}>
      <clipPath id={id}><circle cx="60" cy="42" r="31" /></clipPath>
      <path d="M84 92l24 20-9 5-25-14z" fill={d.asa} />
      <path d="M50 113v9m-6 0h10M70 113v9m-4 0h10" stroke={d.pe ?? PRETO} strokeWidth="4" strokeLinecap="round" fill="none" />
      <ellipse cx="60" cy="80" rx="37" ry="36" fill={d.corpo} />
      <ellipse cx="60" cy="86" rx="28" ry="30" fill={d.barriga} />
      {d.peito}
      <path d="M25 72c-7 14-4 28 8 35 5-10 6-23 2-34zM95 72c7 14 4 28-8 35-5-10-6-23-2-34z" fill={d.asa} />
      {!visual.cabeca && d.topete}
      <circle cx="60" cy="42" r="31" fill={d.cabeca} />
      <g clipPath={`url(#${id})`}>{d.rosto}</g>
      <circle cx="60" cy="42" r="30.200" fill="none" stroke={PRETO} strokeWidth="2" strokeOpacity={visual.ave === 'bento' ? 1 : 0.35} />
      {visual.pescoco && PESCOCO[visual.pescoco]}
      <circle cx="46" cy="42" r="6.500" fill={d.olho ?? '#fff'} /><circle cx="74" cy="42" r="6.500" fill={d.olho ?? '#fff'} />
      <circle cx="47.500" cy="42" r="3.600" fill={PRETO} /><circle cx="72.500" cy="42" r="3.600" fill={PRETO} />
      <circle cx="48.800" cy="40.600" r="1.200" fill="#fff" /><circle cx="73.800" cy="40.600" r="1.200" fill="#fff" />
      <Bico d={d} humor={humor} />
      {visual.rosto && ROSTO[visual.rosto]}
      {visual.cabeca && CABECA[visual.cabeca]}
      {humor === 'canta' && corte === 'inteiro' && <g transform="translate(6 4)"><path d="M98 30V14l11-3v15" stroke="#23804a" strokeWidth="3.500" fill="none" strokeLinejoin="round" /><circle cx="95" cy="31" r="4" fill="#23804a" /><circle cx="106" cy="27" r="4" fill="#23804a" /></g>}
    </svg>
  )
}
