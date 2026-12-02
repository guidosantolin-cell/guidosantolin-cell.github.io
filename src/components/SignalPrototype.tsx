import { SignalVideoCongrats } from './SignalVideoCongrats'
import { SignalVideoOnboarding } from './SignalVideoOnboarding'
import { SignalHome, SignalHomePreview } from './SignalHome'
import { useSignalPlayback, useDemoTimeline } from './signalPlayback'
import { SignalPhoneViewport, SignalScreenContent, SignalSheet, SignalLegalLink, SignalLegalReference } from './SignalPrototypePrimitives'
import { useEffect, useRef, useState } from 'react'
import { SignalTrialIcon } from './SignalTrialIcon'
import './signal-prototype.css'
import { SignalArgentinaPrototypeGallery } from './SignalArgentinaPrototype'
import { SignalChilePrototypeGallery } from './SignalChilePrototype'
import { SignalBrazilPrototypeGallery } from './SignalBrazilPrototype'

const assets = '/case-studies/signal-personalizado/assets'
const figma = 'https://www.figma.com/design/NPF1L9jgOapXoNuM7OL50U/-All-sites--SIGNALS-Value-prop--HO-'
const variants = [
  { id: 'bau', title: 'BAU', description: 'Beneficio personalizado dentro de la oferta de la tarjeta.', handoff: '24203-160813', prototype: '24775-26493' },
  { id: 'trial', title: 'Free Trial', description: 'Beneficio personalizado y activación opcional de Meli+.', handoff: '25553-113288', prototype: '25562-140265' },
  { id: 'meli', title: 'Meli+', description: 'El beneficio convive con las ventajas de una suscripción vigente.', handoff: '25553-108969', prototype: '25562-149869' },
] as const
type Variant = typeof variants[number]
type Stage = 'entry' | 'onboarding' | 'review' | 'processing' | 'success'
const addresses = [
  'Manzano 99, Florida Delegación, Álvaro Obregón, 01030 Ciudad de México, CDMX',
  'Av. Veracruz 102, Roma Norte, Cuauhtémoc, 06700 Ciudad de México, CDMX',
  'Av. México 188, Hipódromo, Cuauhtémoc, 06100 Ciudad de México, CDMX',
  'Insurgentes Sur 1602, Crédito Constructor, Benito Juárez, 03940 Ciudad de México, CDMX, México',
]

function Asset({ name }: { name: string }) {
  return <img src={`${assets}/${name}.svg`} alt="" />
}

export function SignalMiniCard({ onStart }: { onStart?: () => void }) {
  return (
    <div className="signal-mini">
      <div className="signal-mini-label">Tarjeta de crédito <Asset name="visa" /></div>
      <div className="signal-mini-banner">
        <div className="signal-mini-art"><img src={`${assets}/card.png`} alt="" /></div>
        <p className="signal-mini-offer">Sin anualidad y<br />con límite de<br />$ 10,000</p>
        <div className="signal-mini-footer">
          <Asset name="benefits" />
          <p><strong>Hasta 50% OFF</strong> en tenis <strong>Reebok</strong></p>
          {onStart ? <button type="button" data-demo-target="request" onClick={onStart}>Pedir tarjeta</button> : <span className="signal-mini-action" data-demo-target="request">Pedir tarjeta</span>}
        </div>
      </div>
    </div>
  )
}

export function SignalProjectCover({ compact = false }: { compact?: boolean }) {
  const { playing, toggle } = useSignalPlayback()
  return (
    <div className={`signal-cover signal-cover-live${compact ? ' signal-cover-compact' : ''}`} role="group" aria-label="Signal Personalizado: recorrido automático del prototipo mobile">
      <p>Signal Personalizado</p>
      <div className="signal-cover-window" aria-hidden="true" inert>
        <div className="signal-cover-device"><SignalMobileFlow variant={variants[0]} preview paused={!playing} /></div>
      </div>
      {!compact && <button className="signal-cover-pause" type="button" onClick={toggle}>{!playing ? 'Reanudar animación' : 'Pausar animación'}</button>}
    </div>
  )
}

function SignalMobileFlow({ variant, preview = false, paused = false }: { variant: Variant; preview?: boolean; paused?: boolean }) {
  const [stage, setStage] = useState<Stage>('entry')
  const { playing, reduced, pause, play, toggle, restart } = useSignalPlayback()
  const [revision, setRevision] = useState(0)
  const [successComplete, setSuccessComplete] = useState(false)
  const [accepted, setAccepted] = useState(false)
  const [trial, setTrial] = useState(false)
  const [day, setDay] = useState('1')
  const [address, setAddress] = useState(addresses[0])
  const [sheet, setSheet] = useState<'date' | 'address' | 'legal' | null>(null)
  const [newAddress, setNewAddress] = useState<string | null>(null)
  const [cursor, setCursor] = useState<{ stage: Stage; x: number; y: number; click: boolean } | null>(null)
  const phoneRef = useRef<HTMLDivElement>(null)
  const screenRef = useRef<HTMLDivElement>(null)
  const autoPlaying = preview ? !paused : playing
  const createEvents = () => {
    const events: { at: number; run: () => void }[] = []
    const after = (at: number, run: () => void) => events.push({ at, run })
      const pointAt = (target: string, click = false) => {
        const phone = phoneRef.current
        const control = phone?.querySelector<HTMLElement>(`[data-demo-target="${target}"]`)
        if (!phone || !control) return
        const frame = phone.getBoundingClientRect()
        const rect = control.getBoundingClientRect()
        const scale = frame.width / phone.offsetWidth
        setCursor({ stage, x: (rect.left + rect.width / 2 - frame.left) / scale, y: (rect.top + rect.height / 2 - frame.top) / scale, click })
      }
      if (stage === 'success' && preview && successComplete) after(2000, () => { setStage('entry'); setSuccessComplete(false); setAccepted(false); setTrial(false) })
      if (stage === 'entry') {
        after(300, () => pointAt('request'))
        after(2200, () => pointAt('request', true))
        after(2900, () => { setCursor(null); setStage('onboarding') })
      }
      if (stage === 'review') {
        after(1800, () => screenRef.current?.scrollTo({ top: screenRef.current.scrollHeight, behavior: reduced ? 'instant' : 'smooth' }))
        if (variant.id === 'trial') {
          after(3000, () => pointAt('trial'))
          after(4200, () => { pointAt('trial', true); setTrial(true) })
        }
        after(variant.id === 'trial' ? 5000 : 3000, () => pointAt('terms'))
        after(variant.id === 'trial' ? 6200 : 4200, () => { pointAt('terms', true); setAccepted(true) })
        after(variant.id === 'trial' ? 7200 : 5200, () => pointAt('submit'))
        after(variant.id === 'trial' ? 8400 : 6400, () => pointAt('submit', true))
        after(variant.id === 'trial' ? 9100 : 7100, () => { setCursor(null); setStage('processing') })
      }
    if (stage === 'processing') after(3000, () => setStage('success'))
    return events
  }
  useDemoTimeline(`${variant.id}:${stage}:${revision}:${successComplete}`, autoPlaying && !sheet, createEvents)
  const reset = () => {
    setCursor(null); setSuccessComplete(false); restart(); setRevision(value => value + 1); setStage('entry'); setAccepted(false); setTrial(false); setDay('1')
    setAddress(addresses[0]); setSheet(null); setNewAddress(null)
  }
  return (
    <>
      {!preview && <div className="signal-flow-tools">
        <p aria-live="polite">{({ entry: '1. Home · Minicard', onboarding: '2. Onboarding', review: '3. Revisión y confirmación', processing: '4. Preparación', success: '5. Confirmación' })[stage]}</p>
        <div className="signal-playback-controls">
          {(stage !== 'success' || !successComplete) && <button type="button" onClick={toggle}>{playing ? 'Pausar' : 'Reproducir'}</button>}
          {stage === 'success' && successComplete && <button type="button" onClick={() => { setSuccessComplete(false); setRevision(value => value + 1); play() }}>Repetir confirmación</button>}
          <button type="button" onClick={reset}>Reiniciar</button>
        </div>
      </div>}
      <SignalPhoneViewport preview={preview}><div className={`signal-mobile signal-mobile-${stage}`} ref={phoneRef} data-demo-playing={autoPlaying} data-signal-variant={variant.id} data-stage={stage} onPointerDownCapture={pause} onKeyDownCapture={pause}>
        {stage !== 'entry' && <div className="signal-status"><span>9:30</span><div><Asset name="wifi" /><Asset name="signal" /><Asset name="battery" /></div></div>}
        <div className="signal-phone-base" inert={!!sheet}><SignalScreenContent stage={stage} scrollRef={screenRef} reduced={reduced}>
          {stage === 'entry' && <SignalHome><SignalMiniCard onStart={preview ? undefined : () => { setStage('onboarding'); if (!reduced) play() }} /></SignalHome>}
          {stage === 'onboarding' && <SignalVideoOnboarding key={revision} playing={autoPlaying} onComplete={() => setStage('review')} onSkip={() => setStage('review')} onPlaybackBlocked={preview ? undefined : pause} />}
          {stage === 'review' && (
            <div className="signal-review">
              <div className="signal-review-nav"><button type="button" className="signal-icon-button" aria-label="Volver al onboarding" onClick={() => setStage('onboarding')}><Asset name="back" /></button></div>
              <h4>Tendrás $ 10,000 de límite en tu tarjeta</h4>
              <div className="signal-fields">
                <div className="signal-detail"><Asset name={variant.id === 'meli' ? 'present-meli' : 'present'} /><div><p>Beneficios de la tarjeta</p>{variant.id === 'meli' ? <strong>• Hasta {'{n}'}% de cashback <Asset name="meli-tag" /><br />• Hasta {'{n}'} meses sin intereses<br />• Sin anualidad</strong> : <strong>• Sin anualidad<br />• Hasta 24 meses sin intereses</strong>}</div></div>
                <div className="signal-detail"><Asset name="discount" /><div><p>Exclusivo para ti</p><strong>Hasta $ 50,000 OFF en tenis Reebook en Martí este lunes</strong></div></div>
                <div className="signal-detail signal-detail-edit"><Asset name="calendar" /><div><p>Fecha de vencimiento</p><strong>Día {day} de cada mes</strong></div><button type="button" onClick={() => setSheet('date')} aria-label="Modificar fecha de vencimiento">Modificar</button></div>
                <div className="signal-detail signal-detail-edit"><Asset name="shipping" /><div><p>Envío de tarjeta física</p><strong className="signal-address" title={address}>{address}</strong></div><button type="button" onClick={() => setSheet('address')} aria-label="Modificar dirección de envío">Modificar</button></div>
              </div>
              {variant.id === 'trial' && <label className="signal-trial"><SignalTrialIcon /><div><strong>Ganar hasta {'{n}'}% de cashback con Meli+ gratis</strong><p>{'{n}'} {'{mes/meses}'} de Meli+ gratis!<br />Después, $ {'{meli_price}'}/mes.<br />Cancela cuando quieras.</p></div><input data-demo-target="trial" type="checkbox" role="switch" aria-label="Agregar Meli+ gratis" checked={trial} onChange={e => setTrial(e.target.checked)} /></label>}
              <div className="signal-review-actions">
                <label className="signal-legal"><input data-demo-target="terms" type="checkbox" checked={accepted} onChange={e => setAccepted(e.target.checked)} /><span>{variant.id === 'trial' ? <>Al pedir, acepto los <SignalLegalLink onOpen={() => setSheet('legal')}>Términos y Condiciones</SignalLegalLink> y la <SignalLegalLink onOpen={() => setSheet('legal')}>Carátula</SignalLegalLink>.</> : <>Acepto los <SignalLegalLink onOpen={() => setSheet('legal')}>Términos y Condiciones</SignalLegalLink> y la <SignalLegalLink onOpen={() => setSheet('legal')}>Carátula</SignalLegalLink>. Autorizo a Mercado Lending, S.A. de C.V. a consultar mis antecedentes crediticios. <SignalLegalLink onOpen={() => setSheet('legal')}>Revisar autorización</SignalLegalLink>.</>}</span></label>
                <button type="button" className="signal-primary" data-demo-target="submit" disabled={!accepted} onClick={() => { setStage('processing'); if (!reduced) play() }}>Pedir tarjeta gratis</button>
              </div>
            </div>
          )}
          {stage === 'processing' && <div className="signal-pre-congrats" role="status" aria-label="Preparando tu tarjeta"><img src={`${assets}/video/mlm-pre-congrats.png`} alt="" /><div className="signal-pre-congrats-dimmer" /><h4>Falta poco...</h4><div className="signal-video-progress"><span /></div></div>}
          {stage === 'success' && <SignalVideoCongrats key={revision} playing={autoPlaying} onComplete={() => setSuccessComplete(true)} onPlaybackBlocked={preview ? undefined : pause} />}
        </SignalScreenContent></div>
        {stage !== 'entry' && <div className="signal-home-indicator" />}
        {autoPlaying && cursor?.stage === stage && <div className={`signal-demo-cursor${cursor.click ? ' signal-demo-click' : ''}`} style={{ left: cursor.x, top: cursor.y }} aria-hidden="true">
          <span className="signal-demo-ripple" />
          <svg width="28" height="34" viewBox="0 0 28 34" fill="none"><path d="M3 2L24 20L14 21L10 31L3 2Z" fill="white" stroke="#17172b" strokeWidth="2" strokeLinejoin="round" /></svg>
        </div>}
      <SignalSheet open={!!sheet} title={sheet === 'legal' ? 'Referencia legal del prototipo' : sheet === 'date' ? 'Elige la fecha de pago' : '¿Dónde quieres recibir tu tarjeta?'} onClose={() => setSheet(null)} lang="es-MX" large={sheet === 'address'}>{sheet === 'legal' ? <SignalLegalReference href={`${figma}?node-id=${variant.prototype}`} /> : <>        {sheet === 'date' ? <><p>Tendrás hasta este día de cada mes para pagar tu estado de cuenta sin intereses.</p>{['1', '7', '15'].map(value => <label key={value}><input type="radio" name="payment-day" checked={day === value} onChange={() => { setDay(value); setSheet(null) }} />Día {value}</label>)}</> : <>{addresses.map(value => <label key={value}><input type="radio" name="shipping-address" checked={address === value} onChange={() => { setAddress(value); setSheet(null) }} />{value}</label>)}{newAddress === null ? <button type="button" className="signal-add-address" onClick={() => setNewAddress('')}><Asset name="add" />Agregar otra dirección <Asset name="arrow-right" /></button> : <form onSubmit={e => { e.preventDefault(); if (newAddress.trim()) { setAddress(newAddress.trim()); setSheet(null); setNewAddress(null) } }}><label className="signal-new-address">Otra dirección<input required value={newAddress} onChange={e => setNewAddress(e.target.value)} /></label><button type="submit" className="signal-primary">Guardar dirección</button></form>}</>}
</>}</SignalSheet></div></SignalPhoneViewport>
      {!preview && <p className="signal-playback-status" role="status">{stage === 'success' && successComplete ? 'Recorrido finalizado. Podés repetir la confirmación o reiniciar.' : playing ? 'Reproducción automática · Simulación' : 'En pausa · Podés explorar o reanudar'}</p>}
      {!preview && stage === 'processing' && !playing && <button className="signal-external-next" type="button" onClick={() => { setStage('success'); if (!reduced) play() }}>Ver confirmación</button>}
      {!preview && stage === 'onboarding' && <button type="button" className="signal-external-next" onClick={() => { pause(); setStage('review') }}>Avanzar a la revisión</button>}

    </>
  )
}

export function SignalPrototypeGallery() {
  const [active, setActive] = useState<Variant | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = dialogRef.current
    if (active && dialog && !dialog.open) dialog.showModal()
    if (!active && dialog?.open) dialog.close()
  }, [active])
  return (
    <section className="mt-16" aria-labelledby="signal-prototypes-title">
      <h2 id="signal-prototypes-title" className="text-2xl font-semibold text-neutral-900">Prototipos</h2>
      <h3 className="mt-5 text-lg font-semibold text-neutral-900">Mobile · México (MLM) · Mercado Pago</h3>
      <p className="mt-2 text-sm text-neutral-600">Mirá el recorrido automático o pausalo para explorar cómo el beneficio personalizado acompaña el recorrido desde la minicard hasta la confirmación. Los datos y beneficios son ejemplos del handoff; estas simulaciones no solicitan tarjetas ni activan suscripciones.</p>
      <div className="signal-gallery">
        {variants.map(variant => <article key={variant.id}>
          <h4>{variant.title}</h4><p>{variant.description}</p>
          <div className="signal-gallery-preview"><SignalHomePreview><SignalMiniCard /></SignalHomePreview></div>
          <button type="button" className="signal-open-prototype" onClick={() => setActive(variant)}>Reproducir {variant.title}</button>
          <div className="signal-source-links"><a href={`${figma}?node-id=${variant.handoff}`} target="_blank" rel="noreferrer">Handoff ↗</a><a href={`${figma}?node-id=${variant.prototype}`} target="_blank" rel="noreferrer">Ejemplo en Figma ↗</a></div>
        </article>)}
      </div>
      <p className="mt-4 text-xs text-neutral-500">Onboarding y confirmación con los videos originales de Figma. Reproducción automática sin sonido, con opción de pausa y navegación manual.</p>
      <SignalBrazilPrototypeGallery />
      <p className="mt-12 text-sm text-neutral-600">Recorridos automáticos con cursor y videos originales. Podés pausar o explorar cada paso. Los datos son ilustrativos; esta simulación no solicita tarjetas.</p>
      <div className="signal-regional-gallery"><SignalArgentinaPrototypeGallery /><SignalChilePrototypeGallery /></div>
      <dialog ref={dialogRef} className="signal-proto-dialog" aria-label={`Prototipo Signal Personalizado ${active?.title ?? ''}`} onCancel={() => setActive(null)} onClick={e => { if (e.target === e.currentTarget) setActive(null) }}>
        <div className="signal-dialog-header"><h3>{active?.title} · MLM · Mercado Pago</h3><button type="button" onClick={() => setActive(null)}>Cerrar</button></div>
        {active && <SignalMobileFlow key={active.id} variant={active} />}
      </dialog>
    </section>
  )
}
