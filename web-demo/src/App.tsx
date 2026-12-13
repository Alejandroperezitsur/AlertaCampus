import { useEffect, useState, type FormEvent } from 'react'
import { Bell, BellRing, Check, ChevronDown, CircleAlert, GraduationCap, Megaphone, Plus, Send, Trash2 } from 'lucide-react'

type NoticeKind = 'Académico' | 'Cafetería' | 'Emergencia' | 'Evento'
type Notice = { id: string; title: string; body: string; kind: NoticeKind; audience: string; createdAt: string; read: boolean }
const storageKey = 'alertacampus.web-demo.inbox.v1'
const kindStyle: Record<NoticeKind, { icon: typeof Bell; className: string }> = {
  Académico: { icon: GraduationCap, className: 'academic' },
  Cafetería: { icon: Bell, className: 'food' },
  Emergencia: { icon: CircleAlert, className: 'urgent' },
  Evento: { icon: Megaphone, className: 'event' },
}

function readInbox(): Notice[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]')
    if (!Array.isArray(value)) return []
    return value.filter((item): item is Notice => Boolean(
      item && typeof item === 'object' && typeof item.id === 'string' &&
      typeof item.title === 'string' && typeof item.body === 'string' &&
      typeof item.audience === 'string' && typeof item.createdAt === 'string' &&
      Number.isFinite(Date.parse(item.createdAt)) && typeof item.read === 'boolean' &&
      Object.prototype.hasOwnProperty.call(kindStyle, item.kind)
    ))
  }
  catch { return [] }
}

export default function App() {
  const [inbox, setInbox] = useState<Notice[]>(readInbox)
  const [kind, setKind] = useState<NoticeKind>('Académico')
  const [audience, setAudience] = useState('Comunidad estudiantil')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(inbox)) } catch { setError('El navegador no permite guardar la bandeja local.') }
  }, [inbox])

  function sendNotice(event: FormEvent) {
    event.preventDefault()
    setError('')
    if (title.trim().length < 4 || body.trim().length < 8) { setError('Agrega un título y un mensaje con más contexto.'); return }
    const notice: Notice = { id: crypto.randomUUID(), title: title.trim(), body: body.trim(), kind, audience, createdAt: new Date().toISOString(), read: false }
    setInbox(current => [notice, ...current])
    setTitle('')
    setBody('')
    setSent(true)
    window.setTimeout(() => setSent(false), 3000)
  }

  function markRead(id: string) { setInbox(current => current.map(item => item.id === id ? { ...item, read: true } : item)) }

  return <main className="campus-shell">
    <header className="campus-topbar"><a className="campus-brand" href="#inicio"><span className="campus-logo"><BellRing size={19} /></span><span>AlertaCampus<small>Centro de avisos</small></span></a><span className="local-badge"><span /> DEMO LOCAL</span></header>
    <section className="campus-hero" id="inicio"><div className="hero-copy"><span className="eyebrow">COMUNICACIÓN UNIVERSITARIA</span><h1>Un aviso claro<br /><span>llega más lejos.</span></h1><p>Redacta una notificación y observa cómo aparece en la bandeja del mismo navegador. Es una simulación local: nunca contacta a estudiantes ni envía mensajes reales.</p></div><div className="hero-stat"><div className="stat-icon"><BellRing size={20} /></div><strong>{inbox.length.toString().padStart(2, '0')}</strong><span>{inbox.length === 1 ? 'aviso en la bandeja' : 'avisos en la bandeja'}</span></div></section>
    <section className="campus-layout" aria-label="Simulación de avisos">
      <form className="compose-card" onSubmit={sendNotice}>
        <div className="card-heading"><div><span className="eyebrow">SIMULADOR</span><h2>Redactar aviso</h2></div><span className="compose-step"><Plus size={15} /> Nuevo</span></div>
        <span className="field-label">Tipo de aviso</span><div className="kind-grid" role="group" aria-label="Tipo de aviso">
          {(Object.keys(kindStyle) as NoticeKind[]).map(value => { const Icon = kindStyle[value].icon; return <button key={value} type="button" className={`kind-choice ${kind === value ? 'selected' : ''} ${kindStyle[value].className}`} onClick={() => setKind(value)} aria-pressed={kind === value}><Icon size={17} /><span>{value}</span></button> })}
        </div>
        <label className="field-label" htmlFor="audience">Destinatarios</label><div className="select-wrap"><select id="audience" value={audience} onChange={event => setAudience(event.target.value)}><option>Comunidad estudiantil</option><option>Ingeniería en Sistemas</option><option>Docentes</option><option>Personal del campus</option></select><ChevronDown size={16} /></div>
        <label className="field-label" htmlFor="notice-title">Título</label><input id="notice-title" maxLength={72} value={title} onChange={event => setTitle(event.target.value)} placeholder="Ej. Cambio de aula · Grupo 6A" required />
        <div className="label-row"><label className="field-label" htmlFor="notice-body">Mensaje</label><span>{body.length}/240</span></div><textarea id="notice-body" maxLength={240} value={body} onChange={event => setBody(event.target.value)} placeholder="Escribe la información que necesita la comunidad…" required rows={4} />
        {error && <p className="form-error" role="alert">{error}</p>}{sent && <p className="success-note" role="status"><Check size={15} /> Aviso simulado en la bandeja local.</p>}
        <button className="send-button" type="submit"><Send size={16} /> Simular recepción</button>
        <p className="security-note"><span /> Solo navegador · Sin FCM · Sin envíos remotos</p>
      </form>

      <section className="inbox-card" aria-labelledby="inbox-title"><div className="card-heading"><div><span className="eyebrow">VISTA DE ESTUDIANTE</span><h2 id="inbox-title">Bandeja local</h2></div>{inbox.length > 0 && <button className="clear-button" type="button" onClick={() => setInbox([])}><Trash2 size={15} /> Limpiar</button>}</div>
        <div className="inbox-list" aria-live="polite">{inbox.length === 0 ? <div className="empty-inbox"><div className="empty-icon"><Bell size={22} /></div><strong>La bandeja está lista</strong><p>Redacta un aviso de muestra para ver cómo lo recibiría la comunidad.</p><span>Los avisos se guardan solo en este navegador.</span></div> : inbox.map(notice => { const Icon = kindStyle[notice.kind].icon; return <article key={notice.id} className={`notice ${notice.read ? 'read' : ''}`}>
          <div className={`notice-icon ${kindStyle[notice.kind].className}`}><Icon size={17} /></div><div className="notice-content"><div className="notice-meta"><span>{notice.kind}</span><time dateTime={notice.createdAt}>{new Intl.DateTimeFormat('es-MX', { hour: '2-digit', minute: '2-digit' }).format(new Date(notice.createdAt))}</time></div><h3>{notice.title}</h3><p>{notice.body}</p><div className="notice-footer"><span>{notice.audience}</span>{!notice.read && <button type="button" className="mark-read" onClick={() => markRead(notice.id)}><i /> Marcar leído</button>}</div></div>
        </article> })}</div>
      </section>
    </section>
    <footer className="campus-footer"><GraduationCap size={18} /><span>Práctica académica · Simulación aislada para demostración</span><span className="credit">Alejandro Pérez Vázquez</span></footer>
  </main>
}
