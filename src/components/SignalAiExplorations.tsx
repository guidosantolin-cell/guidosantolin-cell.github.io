import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Proposal1 from './signal-explorations/Proposal1'
import Proposal2 from './signal-explorations/Proposal2'
import Proposal3 from './signal-explorations/Proposal3'
import { useDemoTimeline, useSignalPlayback } from './signalPlayback'
import './signal-ai-explorations.css'

const proposals = [
  { title: 'Integrada al listado de beneficios', description: 'El beneficio personalizado cierra el listado y comparte el patrón de lectura de los beneficios base.', node: '23047-9922', View: Proposal1 },
  { title: 'Banner o módulo destacado', description: 'Una pieza promocional propia da mayor jerarquía visual al beneficio, antes del listado.', node: '23047-10128', View: Proposal2 },
  { title: 'Módulo al final del formulario', description: 'El beneficio se presenta como un módulo de elección, separado de la lista inicial.', node: '23047-10132', View: Proposal3 },
]
const figma = 'https://www.figma.com/design/fdtVpO5XhiDr0FT4eIO0Br/-All-sites--SIGNALS-Value-prop--Proceso-'
type Mode = 'overview' | 'web' | 'mobile'
const views: Record<Mode, { x: number; y: number; w: number; h: number; label: string }> = {
  overview: { x: 0, y: 0, w: 1670, h: 1225, label: 'Conjunto' },
  web: { x: 228, y: 255, w: 702, h: 850, label: 'Web' },
  mobile: { x: 1192, y: 190, w: 390, h: 920, label: 'Mobile' },
}

/** Original vector layers and text, uniformly scaled from their Figma canvas. */
function ExplorationCanvas({ index, mode, expanded = false }: { index: number; mode: Mode; expanded?: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)
  const crop = views[mode]
  useLayoutEffect(() => {
    const element = host.current
    if (!element) return
    const resize = () => setScale(Math.min(Math.max(1, element.clientWidth - 32) / crop.w, (expanded ? Math.max(240, window.innerHeight - 190) : mode === 'overview' ? 800 : 620) / crop.h))
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(element)
    window.addEventListener('resize', resize)
    return () => { observer.disconnect(); window.removeEventListener('resize', resize) }
  }, [crop, expanded, mode])
  const View = proposals[index].View
  return <div ref={host} className="signal-exploration-canvas-host" role="img" aria-label={`Propuesta ${index + 1}: ${proposals[index].title}. Vista ${crop.label}. Exploración de baja fidelidad.`}>
    <div className="signal-exploration-crop" style={{ width: crop.w * scale, height: crop.h * scale }}>
      <div key={`${index}:${mode}`} className="signal-exploration-art" style={{ width: 1670, height: 1225, left: -crop.x * scale, top: -crop.y * scale, transform: `scale(${scale})` }} aria-hidden="true" inert><View /></div>
    </div>
  </div>
}

export function SignalAiExplorations() {
  const [index, setIndex] = useState(0)
  const [mode, setMode] = useState<Mode>(() => window.matchMedia('(max-width: 639px)').matches ? 'mobile' : 'overview')
  const [visible, setVisible] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const section = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const enlarge = useRef<HTMLButtonElement>(null)
  const { playing, pause, toggle } = useSignalPlayback()
  const running = playing && visible && !expanded
  useDemoTimeline(`exploration:${index}`, running, () => [{ at: 7000, run: () => setIndex(value => (value + 1) % proposals.length) }])
  useEffect(() => {
    const element = section.current
    if (!element) return
    const observer = new IntersectionObserver(entries => setVisible(entries[0].isIntersecting), { threshold: .2 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (expanded && dialog.current && !dialog.current.open) dialog.current.showModal()
    if (!expanded && dialog.current?.open) dialog.current.close()
  }, [expanded])
  const select = (value: number) => { pause(); setIndex(value) }
  const selectMode = (value: Mode) => { pause(); setMode(value) }
  const close = () => { setExpanded(false); enlarge.current?.focus({ preventScroll: true }) }
  const controls = (large = false) => <div className="signal-exploration-controls" aria-label={large ? 'Vistas ampliadas' : 'Vistas de la propuesta'}>{(Object.keys(views) as Mode[]).map(value => <button type="button" key={value} aria-pressed={mode === value} onClick={() => selectMode(value)}>{views[value].label}</button>)}</div>
  const choices = (large = false) => <div className="signal-exploration-choices" role="group" aria-label={large ? 'Elegir propuesta ampliada' : 'Elegir propuesta'}>{proposals.map((p, i) => <button type="button" key={p.node} aria-pressed={index === i} onClick={() => select(i)}><span>0{i + 1}</span>Propuesta {i + 1}</button>)}</div>
  return <div ref={section} className="signal-ai-explorations" data-playing={running}>
    <div className="signal-exploration-top"><span>IDEACIÓN CON IA · BAJA FIDELIDAD</span><button type="button" onClick={toggle}>{playing ? 'Pausar presentación' : 'Reanudar presentación'}</button></div>
    {choices()}
    <div className="signal-exploration-description" aria-live={running ? 'off' : 'polite'}><h3>{proposals[index].title}</h3><p>{proposals[index].description}</p></div>
    <div className="signal-exploration-toolbar">{controls()}<button ref={enlarge} type="button" onClick={() => { pause(); setExpanded(true) }}>Ampliar propuesta ↗</button></div>
    <ExplorationCanvas index={index} mode={mode} />
    <div className="signal-exploration-progress" aria-hidden="true"><span key={index} /></div>
    <div className="signal-exploration-footer"><p>Alternativas generadas con IA para comparar ubicaciones en web y mobile.</p><a href={`${figma}?node-id=${proposals[index].node}`} target="_blank" rel="noreferrer" onFocus={pause}>Ver propuesta {index + 1} en Figma ↗</a></div>
    <dialog ref={dialog} className="signal-exploration-dialog" aria-label="Comparar exploraciones de componentes con IA" onCancel={event => { event.preventDefault(); close() }} onClick={event => { if (event.target === event.currentTarget) close() }}>
      <div className="signal-exploration-dialog-header"><h3>Exploraciones de baja fidelidad</h3><button type="button" onClick={close}>Cerrar</button></div>
      {expanded && <>{choices(true)}<div className="signal-exploration-dialog-toolbar"><h4>{proposals[index].title}</h4>{controls(true)}</div><ExplorationCanvas index={index} mode={mode} expanded /><a className="signal-exploration-dialog-source" href={`${figma}?node-id=${proposals[index].node}`} target="_blank" rel="noreferrer">Ver propuesta {index + 1} en Figma ↗</a></>}
    </dialog>
  </div>
}
