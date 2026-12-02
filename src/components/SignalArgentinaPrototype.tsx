import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { SignalVideoOnboarding } from './SignalVideoOnboarding'
import { SignalVideoCongrats } from './SignalVideoCongrats'
import { SignalPhoneViewport, SignalScreenContent, SignalSheet, SignalLegalLink, SignalLegalReference } from './SignalPrototypePrimitives'
import { useDemoTimeline, useSignalPlayback } from './signalPlayback'
import './signal-argentina-prototype.css'

const assets = '/case-studies/signal-personalizado/assets'
const source = 'https://www.figma.com/design/NPF1L9jgOapXoNuM7OL50U/-All-sites--SIGNALS-Value-prop--HO-?node-id=24203-126870'
const addresses = ['Calle 12 N° 2345, La Plata, Provincia de Buenos Aires', 'San Martín 789, Rosario, Provincia de Santa Fe', 'Av. Colón 1234, Córdoba Capital, Provincia de Córdoba', 'Av. Santa Fe 2847, Buenos Aires, Provincia de Buenos Aires']
type Stage = 'entry' | 'onboarding' | 'review' | 'processing' | 'success'

function Asset({ name, folder = '' }: { name: string; folder?: string }) {
  return <img src={`${assets}/${folder ? `${folder}/` : ''}${name}.svg`} alt="" />
}

function ArgentinaMiniCard({ onStart }: { onStart?: () => void }) {
  return <div className="signal-mini signal-ar-mini">
    <div className="signal-mini-label">Tarjeta de crédito <Asset folder="mla" name="mastercard" /><Asset folder="mla" name="mercado-logo" /></div>
    <div className="signal-mini-banner">
      <div className="signal-mini-art"><img src={`${assets}/mla/card.webp`} alt="" /></div>
      <p className="signal-mini-offer">Gratis y con<br />$ 10.000<br />de límite</p>
      <div className="signal-mini-footer"><Asset name="benefits" /><p><strong>Hasta 50% OFF</strong> en tienda online de Jumbo</p>{onStart ? <button type="button" data-ar-target="request" onClick={onStart}>Pedir tarjeta</button> : <span className="signal-mini-action">Pedir tarjeta</span>}</div>
    </div>
  </div>
}

/** Localized Home context uses the Argentine banking and navigation frames. */
function ArgentinaHome({ children }: { children: ReactNode }) {
  return <div className="signal-home signal-home-br signal-home-ar" aria-label="Home de Mercado Pago · Argentina">
    <Asset name="br-background" folder="home" />
    <div className="signal-home-status" aria-hidden="true"><span>9:30</span><Asset folder="home" name="br-camera" /><div className="signal-home-status-icons"><Asset folder="home" name="br-wifi" /><Asset folder="home" name="br-signal" /><Asset folder="home" name="br-battery" /></div></div>
    <div className="signal-home-header" aria-hidden="true"><div className="signal-home-profile"><img src={`${assets}/home/br-avatar.png`} alt="" /><strong>Hola, Andrés</strong></div><div className="signal-home-header-icons"><span><Asset folder="home" name="br-search" /></span><span><Asset folder="home" name="br-notifications" /></span></div></div>
    <div className="signal-home-content">
      <div className="signal-home-banking" aria-label="Saldo de ejemplo"><div className="signal-home-tabs"><span className="signal-home-tab-active">Pesos<Asset folder="home" name="corner" /></span>{['Dólares', 'Reservas', 'Inversiones'].map(tab => <span key={tab}>{tab}</span>)}</div>
        <div className="signal-home-bank-panel"><div className="signal-home-balance-row"><div className="signal-home-money"><span>$ 0</span><Asset folder="home" name="visibility" /></div><span className="signal-home-textlink">Entrar<Asset folder="home" name="arrow" /></span></div>
          <div className="signal-ar-income"><span>Hacé rendir tu dinero al <strong>29,9%</strong></span><span>Empezar</span></div>
          <div className="signal-ar-shortcuts" aria-hidden="true"><span><Asset folder="mla" name="deposit" />Ingresar</span><span><Asset folder="mla" name="transfer" />Transferir</span><span><Asset folder="mla" name="alias" />Tus alias</span></div>
        </div>
      </div>
      <div className="signal-home-minicard">{children}</div><div className="signal-home-following" aria-hidden="true"><h4>Préstamos</h4><span className="signal-home-textlink">Consultar<Asset folder="home" name="arrow" /></span></div>
    </div>
    <div className="signal-home-tabbar" aria-hidden="true"><div className="signal-home-nav-items"><span className="signal-home-nav-active"><Asset folder="home" name="home" />Cuenta</span><span><span className="signal-home-nav-icon"><Asset folder="mla" name="cards" /></span>Tarjetas</span><span className="signal-home-nav-pix"><span><Asset folder="mla" name="qr" /></span>QR</span><span><Asset folder="mla" name="payments" />Pagos</span><span><Asset folder="mla" name="more" />Más</span></div><div className="signal-home-bottom-indicator" /></div>
  </div>
}

function ArgentinaFlow() {
  const [stage, setStage] = useState<Stage>('entry')
  const { playing, reduced, pause, play, toggle, restart } = useSignalPlayback()
  const [revision, setRevision] = useState(0)
  const [complete, setComplete] = useState(false)
  const [day, setDay] = useState('1')
  const [address, setAddress] = useState(addresses[0])
  const [sheet, setSheet] = useState<'date' | 'address' | 'legal' | 'fees' | null>(null)
  const [newAddress, setNewAddress] = useState<string | null>(null)
  const [cursor, setCursor] = useState<{ stage: Stage; x: number; y: number; click: boolean } | null>(null)
  const phoneRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  useDemoTimeline(`mla:${stage}:${revision}`, playing && !sheet, () => {
    const point = (target: string, click = false) => {
      const phone = phoneRef.current, control = phone?.querySelector<HTMLElement>(`[data-ar-target="${target}"]`)
      if (!phone || !control) return
      const box = phone.getBoundingClientRect(), rect = control.getBoundingClientRect(), scale = box.width / 360
      setCursor({ stage, x: (rect.left + rect.width / 2 - box.left) / scale, y: (rect.top + rect.height / 2 - box.top) / scale, click })
    }
    if (stage === 'entry') return [{ at: 400, run: () => point('request') }, { at: 2200, run: () => point('request', true) }, { at: 2900, run: () => { setCursor(null); setStage('onboarding') } }]
    if (stage === 'review') return [{ at: 1600, run: () => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: reduced ? 'instant' : 'smooth' }) }, { at: 3000, run: () => point('submit') }, { at: 4200, run: () => point('submit', true) }, { at: 4900, run: () => { setCursor(null); setStage('processing') } }]
    if (stage === 'processing') return [{ at: 800, run: () => setStage('success') }]
    return []
  })
  const reset = () => { setStage('entry'); setComplete(false); setRevision(v => v + 1); setDay('1'); setAddress(addresses[0]); setSheet(null); setNewAddress(null); setCursor(null); restart() }
  return <>
    <div className="signal-flow-tools"><p aria-live="polite">{({ entry: '1. Home · Minicard', onboarding: '2. Onboarding', review: '3. Revisión y confirmación', processing: '4. Preparación', success: '5. Confirmación' })[stage]}</p><div className="signal-playback-controls">{stage === 'success' && complete ? <button type="button" onClick={() => { setComplete(false); setRevision(v => v + 1); play() }}>Repetir confirmación</button> : <button type="button" onClick={toggle}>{playing ? 'Pausar' : 'Reproducir'}</button>}<button type="button" onClick={reset}>Reiniciar</button></div></div>
    <SignalPhoneViewport><div ref={phoneRef} className={`signal-mobile signal-mobile-${stage} signal-ar-phone`} data-ar-stage={stage} data-demo-playing={playing} lang="es-AR" onPointerDownCapture={pause} onKeyDownCapture={pause}>
      {stage !== 'entry' && <div className="signal-status"><span>9:30</span><div><Asset name="wifi" /><Asset name="signal" /><Asset name="battery" /></div></div>}
      <div className="signal-phone-base" inert={!!sheet}><SignalScreenContent stage={stage} scrollRef={scrollRef} reduced={reduced}>
        {stage === 'entry' && <ArgentinaHome><ArgentinaMiniCard onStart={() => { setStage('onboarding'); if (!reduced) play() }} /></ArgentinaHome>}
        {stage === 'onboarding' && <SignalVideoOnboarding key={revision} market="mla" playing={playing} onComplete={() => setStage('review')} onSkip={() => { setStage('review'); if (!reduced) play() }} onPlaybackBlocked={pause} />}
        {stage === 'review' && <div className="signal-ar-review"><div className="signal-review-nav"><button type="button" className="signal-icon-button" aria-label="Volver al onboarding" onClick={() => setStage('onboarding')}><Asset name="back" /></button></div><h4>Vas a tener<br />$ 10.000 de límite</h4>
          <div className="signal-ar-fields"><div className="signal-detail"><Asset name="present" /><div><p>Beneficios de la tarjeta</p><strong>3 cuotas sin interés en Mercado Libre y al comprar en comercios con Mercado Pago</strong></div></div>
            <div className="signal-detail"><Asset name="discount" /><div><p>Exclusivo para vos</p><strong>Hasta $ 100.000 OFF en tienda online Jumbo todos los lunes</strong></div></div>
            <div className="signal-detail signal-detail-edit"><span className="signal-ar-free-icon" aria-hidden="true">$0</span><div><p>Mantenimiento, renovación y envío</p><strong>Gratis</strong></div><button type="button" aria-label="Información de mantenimiento, renovación y envío" onClick={() => setSheet('fees')}>ⓘ</button></div>
            <div className="signal-detail signal-detail-edit"><Asset name="calendar" /><div><p>Fecha de vencimiento</p><strong>Día {day} de cada mes</strong></div><button type="button" aria-label="Modificar fecha de vencimiento" onClick={() => setSheet('date')}>Modificar</button></div>
            <div className="signal-detail signal-detail-edit"><Asset name="shipping" /><div><p>Envío de tarjeta física</p><strong>{address}</strong></div><button type="button" aria-label="Modificar dirección" onClick={() => setSheet('address')}>Modificar</button></div>
          </div>
          <div className="signal-ar-actions"><p>Al pedir la tarjeta de crédito, estás aceptando sus <SignalLegalLink onOpen={() => setSheet('legal')}>Términos y condiciones</SignalLegalLink>.</p><button type="button" className="signal-primary" data-ar-target="submit" onClick={() => { setStage('processing'); if (!reduced) play() }}>Pedir tarjeta gratis</button></div>
        </div>}
        {stage === 'processing' && <div className="signal-pre-congrats signal-ar-pre" role="status" aria-label="Preparando tu tarjeta"><img src={`${assets}/video/mla-pre-congrats.png`} alt="" /><div className="signal-pre-congrats-dimmer" /><div className="signal-video-progress"><span /></div></div>}
        {stage === 'success' && <SignalVideoCongrats key={revision} market="mla" playing={playing} onComplete={() => setComplete(true)} onPlaybackBlocked={pause} />}
      </SignalScreenContent></div>
      {stage !== 'entry' && <div className="signal-home-indicator" />}
      {playing && cursor?.stage === stage && <div className={`signal-demo-cursor${cursor.click ? ' signal-demo-click' : ''}`} style={{ left: cursor.x, top: cursor.y }} aria-hidden="true"><span className="signal-demo-ripple" /><svg width="28" height="34" viewBox="0 0 28 34" fill="none"><path d="M3 2L24 20L14 21L10 31L3 2Z" fill="white" stroke="#17172b" strokeWidth="2" strokeLinejoin="round" /></svg></div>}
      <SignalSheet open={!!sheet} title={sheet === 'date' ? 'Elegí la fecha de vencimiento' : sheet === 'address' ? 'Elegí dónde recibir tu tarjeta' : sheet === 'fees' ? 'Mantenimiento, renovación y envío' : 'Referencia legal del prototipo'} lang="es-AR" large={sheet === 'address'} onClose={() => setSheet(null)}>
        {sheet === 'date' ? <><p>Tendrás hasta este día para pagar tu estado de cuenta. Después no podrás modificar esta fecha.</p>{['1', '7', '17', '23'].map(value => <label key={value}><input type="radio" name="ar-day" checked={day === value} onChange={() => { setDay(value); setSheet(null) }} />Día {value}</label>)}</> : sheet === 'address' ? <>{addresses.map(value => <label key={value}><input type="radio" name="ar-address" checked={address === value} onChange={() => { setAddress(value); setSheet(null) }} />{value}</label>)}{newAddress === null ? <button className="signal-add-address" type="button" onClick={() => setNewAddress('')}>＋ Agregar otra dirección →</button> : <form onSubmit={e => { e.preventDefault(); if (newAddress.trim()) { setAddress(newAddress.trim()); setSheet(null); setNewAddress(null) } }}><label className="signal-new-address">Otra dirección<input required value={newAddress} onChange={e => setNewAddress(e.target.value)} /></label><button className="signal-primary" type="submit">Guardar dirección</button></form>}</> : sheet === 'fees' ? <p>Mantenimiento, renovación y envío: gratis, según el ejemplo del handoff.</p> : <SignalLegalReference href={source} />}
      </SignalSheet>
    </div></SignalPhoneViewport>
    <p className="signal-playback-status" role="status">{complete && stage === 'success' ? 'Recorrido finalizado. Podés repetir la confirmación o reiniciar.' : playing ? 'Reproducción automática · Simulación' : 'En pausa · Podés explorar o reanudar'}</p>
    {stage === 'onboarding' && <button type="button" className="signal-external-next" onClick={() => { pause(); setStage('review') }}>Avanzar a la revisión</button>}
    {stage === 'processing' && !playing && <button type="button" className="signal-external-next" onClick={() => { setStage('success'); if (!reduced) play() }}>Ver confirmación</button>}
  </>
}

export function SignalArgentinaPrototypeGallery() {
  const [open, setOpen] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  useEffect(() => { const dialog = dialogRef.current; if (open && dialog && !dialog.open) dialog.showModal(); if (!open && dialog?.open) dialog.close() }, [open])
  return <div className="mt-12" aria-labelledby="signal-argentina-title"><h3 id="signal-argentina-title" className="text-lg font-semibold text-neutral-900">Mobile · Argentina (MLA) · Mercado Pago</h3><p className="mt-2 text-sm text-neutral-600">Caso BAU: beneficio personalizado de Jumbo, revisión de la solicitud y confirmación. Recorrido automático con cursor, videos originales de Figma, pausa y navegación manual. Los datos y beneficios son ejemplos; esta simulación no solicita tarjetas.</p>
    <div className="signal-gallery"><article><h4>BAU</h4><p>Beneficio personalizado para adquirir la tarjeta de crédito en Argentina.</p><div className="signal-gallery-preview"><div className="signal-home-preview" aria-hidden="true" inert><div className="signal-phone-shell"><ArgentinaHome><ArgentinaMiniCard /></ArgentinaHome></div></div></div><button type="button" className="signal-open-prototype" onClick={() => setOpen(true)}>Reproducir BAU</button><div className="signal-source-links"><a href={source} target="_blank" rel="noreferrer">Flujo en Figma ↗</a></div></article></div>
    <dialog ref={dialogRef} className="signal-proto-dialog signal-ar-dialog" aria-label="Prototipo Signal Personalizado MLA BAU" onCancel={() => setOpen(false)} onClick={e => { if (e.target === e.currentTarget) setOpen(false) }}><div className="signal-dialog-header"><h3>BAU · MLA · Mercado Pago</h3><button type="button" onClick={() => setOpen(false)}>Cerrar</button></div>{open && <ArgentinaFlow />}</dialog>
  </div>
}
