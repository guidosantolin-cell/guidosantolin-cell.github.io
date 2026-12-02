import { useEffect, useRef, useState } from 'react'
import { SignalVideoOnboarding } from './SignalVideoOnboarding'
import { SignalVideoCongrats } from './SignalVideoCongrats'
import { SignalPhoneViewport, SignalScreenContent, SignalSheet, SignalLegalLink, SignalLegalReference } from './SignalPrototypePrimitives'
import { useDemoTimeline, useSignalPlayback } from './signalPlayback'
import { SignalRegionalHome } from './SignalArgentinaPrototype'
import './signal-chile-prototype.css'

const assets = '/case-studies/signal-personalizado/assets'
const figma = 'https://www.figma.com/design/NPF1L9jgOapXoNuM7OL50U/-All-sites--SIGNALS-Value-prop--HO-?node-id='
const variants = [{ id: 'bau', title: 'BAU', node: '24301-26936' }, { id: 'meli', title: 'Meli+', node: '25562-347101' }] as const
type Variant = typeof variants[number]
const addresses = ['Calle 12 N° 2345, La Plata, Provincia de Buenos Aires', 'San Martín 789, Rosario, Provincia de Santa Fe', 'Av. Colón 1234, Córdoba Capital, Provincia de Córdoba', 'Av. Santa Fe 2847, Buenos Aires, Provincia de Buenos Aires']
type Stage = 'entry' | 'onboarding' | 'review' | 'processing' | 'success'

function Asset({ name, folder = '' }: { name: string; folder?: string }) {
  return <img src={`${assets}/${folder ? `${folder}/` : ''}${name}.svg`} alt="" />
}

function ChileMiniCard({ onStart }: { onStart?: () => void }) {
  return <div className="signal-mini signal-ar-mini signal-cl-mini">
    <div className="signal-mini-label">Tarjeta de crédito <Asset folder="mla" name="mastercard" /><Asset folder="mla" name="mercado-logo" /></div>
    <div className="signal-mini-banner">
      <div className="signal-mini-art"><img src={`${assets}/mlc/card.webp`} alt="" /></div>
      <p className="signal-mini-offer">Gratis y con<br />$ 1.500.000<br />de límite</p>
      <div className="signal-mini-footer"><Asset name="benefits" /><p><strong>Hasta 50% OFF</strong> en tu próxima compra</p>{onStart ? <button type="button" data-cl-target="request" onClick={onStart}>Pedir tarjeta</button> : <span className="signal-mini-action">Pedir tarjeta</span>}</div>
    </div>
  </div>
}

function ChileFlow({ variant }: { variant: Variant }) {
  const [stage, setStage] = useState<Stage>('entry')
  const { playing, reduced, pause, play, toggle, restart } = useSignalPlayback()
  const [revision, setRevision] = useState(0)
  const [complete, setComplete] = useState(false)
  const [accepted, setAccepted] = useState(false)
  const [day, setDay] = useState('1')
  const [address, setAddress] = useState(addresses[0])
  const [sheet, setSheet] = useState<'date' | 'address' | 'legal' | 'fees' | null>(null)
  const [newAddress, setNewAddress] = useState<string | null>(null)
  const [cursor, setCursor] = useState<{ stage: Stage; x: number; y: number; click: boolean } | null>(null)
  const phoneRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  useDemoTimeline(`mlc:${variant.id}:${stage}:${revision}`, playing && !sheet, () => {
    const point = (target: string, click = false) => {
      const phone = phoneRef.current, control = phone?.querySelector<HTMLElement>(`[data-cl-target="${target}"]`)
      if (!phone || !control) return
      const box = phone.getBoundingClientRect(), rect = control.getBoundingClientRect(), scale = box.width / 360
      setCursor({ stage, x: (rect.left + rect.width / 2 - box.left) / scale, y: (rect.top + rect.height / 2 - box.top) / scale, click })
    }
    if (stage === 'entry') return [{ at: 400, run: () => point('request') }, { at: 2200, run: () => point('request', true) }, { at: 2900, run: () => { setCursor(null); setStage('onboarding') } }]
    if (stage === 'review') return [{ at: 1600, run: () => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: reduced ? 'instant' : 'smooth' }) }, { at: 2600, run: () => point('terms') }, { at: 3400, run: () => point('terms', true) }, { at: 3800, run: () => setAccepted(true) }, { at: 4500, run: () => point('submit') }, { at: 5300, run: () => point('submit', true) }, { at: 6000, run: () => { setCursor(null); setStage('processing') } }]
    if (stage === 'processing') return [{ at: 800, run: () => setStage('success') }]
    return []
  })
  const reset = () => { setStage('entry'); setComplete(false); setAccepted(false); setRevision(v => v + 1); setDay('1'); setAddress(addresses[0]); setSheet(null); setNewAddress(null); setCursor(null); restart() }
  return <>
    <div className="signal-flow-tools"><p aria-live="polite">{({ entry: '1. Home · Minicard', onboarding: '2. Onboarding', review: '3. Revisión y confirmación', processing: '4. Preparación', success: '5. Confirmación' })[stage]}</p><div className="signal-playback-controls">{stage === 'success' && complete ? <button type="button" onClick={() => { setComplete(false); setRevision(v => v + 1); play() }}>Repetir confirmación</button> : <button type="button" onClick={toggle}>{playing ? 'Pausar' : 'Reproducir'}</button>}<button type="button" onClick={reset}>Reiniciar</button></div></div>
    <SignalPhoneViewport><div ref={phoneRef} className={`signal-mobile signal-mobile-${stage} signal-ar-phone signal-cl-phone`} data-cl-stage={stage} data-demo-playing={playing} lang="es-CL" onPointerDownCapture={pause} onKeyDownCapture={pause}>
      {stage !== 'entry' && <div className="signal-status"><span>9:30</span><div><Asset name="wifi" /><Asset name="signal" /><Asset name="battery" /></div></div>}
      <div className="signal-phone-base" inert={!!sheet}><SignalScreenContent stage={stage} scrollRef={scrollRef} reduced={reduced}>
        {stage === 'entry' && <SignalRegionalHome chile><ChileMiniCard onStart={() => { setStage('onboarding'); if (!reduced) play() }} /></SignalRegionalHome>}
        {stage === 'onboarding' && <SignalVideoOnboarding key={revision} market="mlc" playing={playing} onComplete={() => setStage('review')} onSkip={() => { setStage('review'); if (!reduced) play() }} onPlaybackBlocked={pause} />}
        {stage === 'review' && <div className="signal-ar-review"><div className="signal-review-nav"><button type="button" className="signal-icon-button" aria-label="Volver al onboarding" onClick={() => setStage('onboarding')}><Asset name="back" /></button></div><h4>Vas a tener<br />$ 1.500.000 de límite</h4>
          <div className="signal-ar-fields"><div className="signal-detail"><Asset name="present" /><div><p>Beneficios de la tarjeta</p><strong>{variant.id === 'meli' && <span className="signal-cl-cashback">• {'Hasta {n}% de cashback'}<Asset name="melitag" folder="mlc" /></span>}<span>• {'Hasta {n} cuotas sin interés en Mercado Libre'}</span><br /><span>• Descuentos exclusivos en compras</span></strong></div></div>
            <div className="signal-detail"><Asset name="discount" /><div><p>Exclusivo para ti</p><strong>Hasta $ 50.000 OFF en tu próxima compra en Mercado Libre</strong></div></div>
            <div className="signal-detail signal-detail-edit"><span className="signal-ar-free-icon" aria-hidden="true">$0</span><div><p>Emisión y mantención</p><strong>Gratis</strong></div><button type="button" aria-label="Información de emisión y mantención" onClick={() => setSheet('fees')}>ⓘ</button></div>
            <div className="signal-detail signal-detail-edit"><Asset name="calendar" /><div><p>Fecha de vencimiento</p><strong>Día {day} de cada mes</strong></div><button type="button" aria-label="Modificar fecha de vencimiento" onClick={() => setSheet('date')}>Modificar</button></div>
            <div className="signal-detail signal-detail-edit"><Asset name="shipping" /><div><p>Envío de tarjeta física</p><strong>{address}</strong></div><button type="button" aria-label="Modificar dirección" onClick={() => setSheet('address')}>Modificar</button></div>
          </div>
          <div className="signal-ar-actions signal-cl-actions"><div className="signal-legal"><input type="checkbox" aria-label="Aceptar términos y condiciones y hoja de resumen" data-cl-target="terms" checked={accepted} onChange={e => setAccepted(e.target.checked)} /><p>Al pedir la tarjeta de crédito, estás aceptando sus <SignalLegalLink onOpen={() => setSheet('legal')}>Términos y condiciones</SignalLegalLink> y su <SignalLegalLink onOpen={() => setSheet('legal')}>Hoja de resumen</SignalLegalLink>.</p></div><button type="button" className="signal-primary" data-cl-target="submit" disabled={!accepted} onClick={() => { setStage('processing'); if (!reduced) play() }}>Pedir tarjeta gratis</button></div>
        </div>}
        {stage === 'processing' && <div className="signal-pre-congrats signal-ar-pre" role="status" aria-label="Preparando tu tarjeta"><img src={`${assets}/video/mla-pre-congrats.png`} alt="" /><div className="signal-pre-congrats-dimmer" /><div className="signal-video-progress"><span /></div></div>}
        {stage === 'success' && <SignalVideoCongrats key={revision} market="mlc" playing={playing} onComplete={() => setComplete(true)} onPlaybackBlocked={pause} />}
      </SignalScreenContent></div>
      {stage !== 'entry' && <div className="signal-home-indicator" />}
      {playing && cursor?.stage === stage && <div className={`signal-demo-cursor${cursor.click ? ' signal-demo-click' : ''}`} style={{ left: cursor.x, top: cursor.y }} aria-hidden="true"><span className="signal-demo-ripple" /><svg width="28" height="34" viewBox="0 0 28 34" fill="none"><path d="M3 2L24 20L14 21L10 31L3 2Z" fill="white" stroke="#17172b" strokeWidth="2" strokeLinejoin="round" /></svg></div>}
      <SignalSheet open={!!sheet} title={sheet === 'date' ? 'Elige la fecha de vencimiento' : sheet === 'address' ? 'Elige dónde recibir tu tarjeta' : sheet === 'fees' ? 'Emisión y mantención' : 'Referencia legal del prototipo'} lang="es-CL" large={sheet === 'address'} onClose={() => setSheet(null)}>
        {sheet === 'date' ? <><p>Tendrás hasta este día para pagar tu estado de cuenta. Después no podrás modificar esta fecha.</p>{['1', '7', '17', '23'].map(value => <label key={value}><input type="radio" name={`cl-day-${variant.id}`} checked={day === value} onChange={() => { setDay(value); setSheet(null) }} />Día {value}</label>)}</> : sheet === 'address' ? <>{addresses.map(value => <label key={value}><input type="radio" name={`cl-address-${variant.id}`} checked={address === value} onChange={() => { setAddress(value); setSheet(null) }} />{value}</label>)}{newAddress === null ? <button className="signal-add-address" type="button" onClick={() => setNewAddress('')}>＋ Agregar otra dirección →</button> : <form onSubmit={e => { e.preventDefault(); if (newAddress.trim()) { setAddress(newAddress.trim()); setSheet(null); setNewAddress(null) } }}><label className="signal-new-address">Otra dirección<input required value={newAddress} onChange={e => setNewAddress(e.target.value)} /></label><button className="signal-primary" type="submit">Guardar dirección</button></form>}</> : sheet === 'fees' ? <p>Emisión y mantención: gratis, según el ejemplo del handoff.</p> : <SignalLegalReference href={`${figma}${variant.node}`} />}
      </SignalSheet>
    </div></SignalPhoneViewport>
    <p className="signal-playback-status" role="status">{complete && stage === 'success' ? 'Recorrido finalizado. Podés repetir la confirmación o reiniciar.' : playing ? 'Reproducción automática · Simulación' : 'En pausa · Podés explorar o reanudar'}</p>
    {stage === 'onboarding' && <button type="button" className="signal-external-next" onClick={() => { pause(); setStage('review') }}>Avanzar a la revisión</button>}
    {stage === 'processing' && !playing && <button type="button" className="signal-external-next" onClick={() => { setStage('success'); if (!reduced) play() }}>Ver confirmación</button>}
  </>
}

export function SignalChilePrototypeGallery() {
  const [selected, setSelected] = useState<Variant | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  useEffect(() => { const dialog = dialogRef.current; if (selected && dialog && !dialog.open) dialog.showModal(); if (!selected && dialog?.open) dialog.close() }, [selected])
  return <section className="signal-regional-country signal-regional-chile" aria-labelledby="signal-chile-title">
    <h3 id="signal-chile-title" className="text-lg font-semibold text-neutral-900">Mobile · Chile (MLC) · Mercado Pago</h3>
    <p className="mt-2 text-sm text-neutral-600">Beneficio personalizado para la próxima compra. Casos BAU y Meli+.</p>
    <div className="signal-gallery">{variants.map(variant => <article key={variant.id}><h4>{variant.title}</h4><p>{variant.id === 'bau' ? 'Beneficio personalizado para adquirir la tarjeta de crédito en Chile.' : 'Beneficio personalizado y cashback para usuarios con Meli+.'}</p><div className="signal-gallery-preview"><div className="signal-home-preview" aria-hidden="true" inert><div className="signal-phone-shell"><SignalRegionalHome chile><ChileMiniCard /></SignalRegionalHome></div></div></div><button type="button" className="signal-open-prototype" onClick={() => setSelected(variant)}>Reproducir {variant.title}</button><div className="signal-source-links"><a href={`${figma}${variant.node}`} target="_blank" rel="noreferrer">Flujo en Figma ↗</a></div></article>)}</div>
    <p className="signal-chile-source-note">Se conservan los valores pendientes de definición (n) y las direcciones de ejemplo del handoff.</p>
    <dialog ref={dialogRef} className="signal-proto-dialog signal-cl-dialog" aria-label={`Prototipo Signal Personalizado MLC ${selected?.title ?? ''}`} onCancel={() => setSelected(null)} onClick={e => { if (e.target === e.currentTarget) setSelected(null) }}><div className="signal-dialog-header"><h3>{selected?.title} · MLC · Mercado Pago</h3><button type="button" onClick={() => setSelected(null)}>Cerrar</button></div>{selected && <ChileFlow key={selected.id} variant={selected} />}</dialog>
  </section>
}
