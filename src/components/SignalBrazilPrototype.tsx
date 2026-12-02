import { SignalVideoCongrats } from './SignalVideoCongrats'
import { SignalHome, SignalHomePreview } from './SignalHome'
import { useSignalPlayback, useDemoTimeline } from './signalPlayback'
import { SignalPhoneViewport, SignalScreenContent, SignalSheet, SignalLegalLink, SignalLegalReference } from './SignalPrototypePrimitives'
import { useEffect, useRef, useState } from 'react'
import { SignalTrialIcon } from './SignalTrialIcon'
import './signal-brazil-prototype.css'

const assets = '/case-studies/signal-personalizado/assets'
const figma = 'https://www.figma.com/design/NPF1L9jgOapXoNuM7OL50U/-All-sites--SIGNALS-Value-prop--HO-'
const variants = [
  { id: 'bau', title: 'BAU', node: '24175-85825', description: 'Beneficio personalizado dentro de la oferta de la tarjeta.' },
  { id: 'trial', title: 'Free Trial', node: '25562-378237', description: 'Beneficio personalizado y activación opcional de Meli+.' },
  { id: 'meli', title: 'Meli+', node: '25562-384651', description: 'Beneficio personalizado para una suscripción Meli+ vigente.' },
] as const
type Variant = typeof variants[number]
type Stage = 'entry' | 'onboarding' | 'review' | 'overlimit' | 'processing' | 'success'
const stageNames: Record<Stage, string> = { entry: '1. Home · Minicard', onboarding: '2. Onboarding', review: '3. Revisión y confirmación', overlimit: '4. Crédito emergencial', processing: '5. Preparación', success: '6. Confirmación' }
const addresses = [
  'Av. Dr. Honório Alvares Timóteo Penteado, 1356 - São Paulo',
  'Rua Juvenal Antônio Ramos, 954 - Florianópolis - Santa Catarina',
  'Rua São Agostinho, 200 - São João do Leste - Rio Grande do Norte',
  'Praça Silveira Marques, 99 - Guarulhos - São Paulo',
]

function Asset({ name, brazil = false }: { name: string; brazil?: boolean }) {
  return <img src={`${assets}/${brazil ? 'mlb/' : ''}${name}.svg`} alt="" />
}

function BrazilMiniCard({ onStart, onBenefits }: { onStart?: () => void; onBenefits?: () => void }) {
  return <div className="signal-mini signal-br-mini">
    <div className="signal-mini-label">Cartão de crédito <Asset name="visa" /></div>
    {onBenefits ? <button className="signal-br-benefits-link" type="button" onClick={onBenefits}>Conhecer benefícios →</button> : <span className="signal-br-benefits-link">Conhecer benefícios →</span>}
    <div className="signal-mini-banner">
      <div className="signal-mini-art"><img src={`${assets}/mlb/mini-imgTcMlaPerspectiva1.png`} alt="" /></div>
      <p className="signal-mini-offer">Sem anuidade.<br />Com R$ 1.000<br />de limite</p>
      <div className="signal-mini-footer"><Asset name="benefits" /><p><strong>30% OFF</strong> em pneus, freios, óleos e mais</p>{onStart ? <button data-br-target="request" type="button" onClick={onStart}>Pedir cartão</button> : <span className="signal-mini-action">Pedir cartão</span>}</div>
    </div>
  </div>
}

function OverlimitImage() {
  return <div className="signal-br-hero" aria-hidden="true"><div className="signal-br-hero-layers">
    <img src={`${assets}/mlb/overlimit-imgContentImage.png`} alt="" />
    <img src={`${assets}/mlb/overlimit-imgContentImage1.png`} alt="" />
    <div className="signal-br-hero-crop signal-br-hero-crop-first"><img src={`${assets}/mlb/overlimit-imgContentImage2.png`} alt="" /></div>
    <div className="signal-br-hero-crop"><img src={`${assets}/mlb/overlimit-imgContentImage3.png`} alt="" /></div>
    <img src={`${assets}/mlb/overlimit-img11.png`} alt="" />
    <div className="signal-br-hero-crop"><img src={`${assets}/mlb/overlimit-img12.png`} alt="" /></div>
  </div></div>
}

function BrazilFlow({ variant }: { variant: Variant }) {
  const [stage, setStage] = useState<Stage>('entry')
  const { playing, reduced, pause, play, toggle, restart } = useSignalPlayback()
  const [successComplete, setSuccessComplete] = useState(false)
  const [revision, setRevision] = useState(0)
  const [accepted, setAccepted] = useState(false)
  const [trial, setTrial] = useState(false)
  const [overlimit, setOverlimit] = useState(false)
  const [day, setDay] = useState('1')
  const [address, setAddress] = useState(addresses[0])
  const [sheet, setSheet] = useState<'date' | 'address' | 'legal' | null>(null)
  const [newAddress, setNewAddress] = useState<string | null>(null)
  const [cursor, setCursor] = useState<{ stage: Stage; x: number; y: number; click: boolean } | null>(null)
  const phoneRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const createEvents = () => {
    const events: { at: number; run: () => void }[] = []
    const after = (at: number, run: () => void) => events.push({ at, run })
      const point = (target: string, click = false) => {
        const phone = phoneRef.current
        const control = phone?.querySelector<HTMLElement>(`[data-br-target="${target}"]`)
        if (!phone || !control) return
        const frame = phone.getBoundingClientRect(), rect = control.getBoundingClientRect()
        const factor = frame.width / 360
        setCursor({ stage, x: (rect.left + rect.width / 2 - frame.left) / factor, y: (rect.top + rect.height / 2 - frame.top) / factor, click })
      }
      if (stage === 'entry') {
        after(400, () => point('request'))
        after(2200, () => point('request', true))
        after(2900, () => setStage('onboarding'))
      }
      if (stage === 'onboarding') after(5000, () => setStage('review'))
      if (stage === 'review') {
        after(1800, () => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: reduced ? 'instant' : 'smooth' }))
        if (variant.id === 'trial') {
          after(3000, () => point('trial'))
          after(4200, () => { point('trial', true); setTrial(true) })
        }
        const delay = variant.id === 'trial' ? 2000 : 0
        after(3000 + delay, () => point('terms'))
        after(4200 + delay, () => { point('terms', true); setAccepted(true) })
        after(5200 + delay, () => point('submit'))
        after(6400 + delay, () => point('submit', true))
        after(7100 + delay, () => setStage('overlimit'))
      }
      if (stage === 'overlimit') {
        after(1800, () => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: reduced ? 'instant' : 'smooth' }))
        after(2800, () => point('continue'))
        after(4200, () => point('continue', true))
        after(4900, () => { setOverlimit(false); setStage('processing') })
      }
    if (stage === 'processing') after(3000, () => setStage('success'))
    return events
  }
  useDemoTimeline(`${variant.id}:${stage}:${revision}`, playing && !sheet, createEvents)
  const reset = () => {
    setStage('entry'); setSuccessComplete(false); restart(); setRevision(value => value + 1); setAccepted(false); setTrial(false); setOverlimit(false)
    setDay('1'); setAddress(addresses[0]); setSheet(null); setNewAddress(null); setCursor(null)
  }
  return <>
    <div className="signal-flow-tools"><p aria-live="polite">{stageNames[stage]}</p><div className="signal-playback-controls">{(stage !== 'success' || !successComplete) && <button type="button" onClick={toggle}>{playing ? 'Pausar' : 'Reproducir'}</button>}{stage === 'success' && successComplete && <button type="button" onClick={() => { setSuccessComplete(false); setRevision(value => value + 1); play() }}>Repetir confirmación</button>}<button type="button" onClick={reset}>Reiniciar</button></div></div>
    <SignalPhoneViewport>
      <div ref={phoneRef} className={`signal-mobile signal-br-phone signal-br-stage-${stage}`} data-br-stage={stage} data-br-variant={variant.id} lang="pt-BR" data-demo-playing={playing} onPointerDownCapture={pause} onKeyDownCapture={pause}>
        {stage !== 'entry' && <div className="signal-status"><span>9:30</span><div><Asset name="wifi" /><Asset name="signal" /><Asset name="battery" /></div></div>}
        <div className="signal-phone-base" inert={!!sheet}><SignalScreenContent stage={stage} scrollRef={scrollRef} reduced={reduced}>
          {stage === 'entry' && <SignalHome brazil><BrazilMiniCard onStart={() => setStage('onboarding')} onBenefits={() => setStage('review')} /></SignalHome>}
          {stage === 'onboarding' && <div className="signal-br-onboarding"><button className="signal-icon-button signal-skip" type="button" aria-label="Pular apresentação" onClick={() => setStage('review')}><Asset name="close" /></button><h4>30% OFF em pneus, freios, óleos e mais</h4><p>Benefício exclusivo até esgotar o estoque.</p><div className="signal-br-progress" /></div>}
          {stage === 'review' && <div className={`signal-br-review signal-br-review-${variant.id}`}>
            <div className="signal-review-nav"><button className="signal-icon-button" type="button" aria-label="Voltar à apresentação" onClick={() => setStage('onboarding')}><Asset name="back" /></button></div>
            <h4>Você vai ter R$ 10.000<br />de limite no seu cartão</h4>
            <div className="signal-br-fields">
              <div className="signal-detail"><Asset name="present" /><div><p>Benefícios do cartão</p><strong>{variant.id === 'meli' && <>• Até 3% de cashback <Asset brazil name="meli-imgNewMelitag" /><br /></>}• Até 18x sem juros no Mercado Livre<br />• Anuidade grátis</strong></div></div>
              <div className="signal-detail"><Asset name="discount" /><div><p>Exclusivo para você</p><strong>Até R$ 50.000 OFF em pneus, freios, óleos e mais na Norauto</strong></div></div>
              <div className="signal-detail signal-detail-edit"><Asset name="calendar" /><div><p>Data de vencimento</p><strong>Dia {day} de cada mês</strong></div><button type="button" aria-label="Alterar data de vencimento" onClick={() => setSheet('date')}>Alterar</button></div>
              <div className="signal-detail signal-detail-edit"><Asset name="shipping" /><div><p>Envio do cartão físico</p><strong className="signal-address" title={address}>{address}</strong></div><button type="button" aria-label="Alterar endereço" onClick={() => setSheet('address')}>Alterar</button></div>
            </div>
            {variant.id === 'trial' && <label className="signal-trial signal-br-trial"><SignalTrialIcon /><div><strong>Ganhar até {'{n}'}% de cashback com Meli+ grátis</strong><p>{'{n}'} {'{mes/meses}'} de Meli+ grátis! Depois, R$ {'{meli_price}'}/mês. Cancele quando quiser.</p></div><input data-br-target="trial" type="checkbox" role="switch" aria-label="Adicionar Meli+ grátis" checked={trial} onChange={e => setTrial(e.target.checked)} /></label>}
            <div className="signal-br-actions"><label className="signal-legal"><input data-br-target="terms" type="checkbox" checked={accepted} onChange={e => setAccepted(e.target.checked)} /><span>Autorizo a consulta ao SCR, solicito o cartão de crédito e aceito os <SignalLegalLink onOpen={() => setSheet('legal')}>Termos e condições{variant.id === 'trial' ? '' : '.'}</SignalLegalLink>{variant.id === 'trial' && <> do produto e do <SignalLegalLink onOpen={() => setSheet('legal')}>Meli+.</SignalLegalLink></>}</span></label><button className="signal-primary" data-br-target="submit" type="button" disabled={!accepted} onClick={() => setStage('overlimit')}>Pedir cartão grátis</button></div>
          </div>}
          {stage === 'overlimit' && <div className="signal-br-overlimit"><OverlimitImage /><h4>Não fique na mão: ative seu crédito emergencial</h4><div className="signal-br-overlimit-rows"><p><Asset brazil name="imgPhysicalCard" />Faça compras que excedam seu limite.</p><p><span className="signal-br-payment"><Asset brazil name="payment" /></span>Pague R$ 14,90 só no mês que usar.</p><p><Asset brazil name="imgDefer" />Sujeito a análise de crédito.</p></div><div className="signal-br-overlimit-actions"><button className="signal-primary" type="button" onClick={() => { setOverlimit(true); setStage('processing'); if (!reduced) play() }}>Ativar crédito emergencial</button><button className="signal-primary signal-br-secondary" data-br-target="continue" type="button" onClick={() => { setOverlimit(false); setStage('processing'); if (!reduced) play() }}>Continuar só com o cartão</button></div></div>}
          {stage === 'processing' && <div className="signal-pre-congrats" role="status" aria-label="Preparando seu cartão"><img src={`${assets}/video/mlb-pre-congrats.png`} alt="" /><div className="signal-pre-congrats-dimmer" /><h4>Falta pouco...</h4><div className="signal-video-progress"><span /></div></div>}
          {stage === 'success' && <SignalVideoCongrats key={revision} market="mlb" playing={playing} onComplete={() => setSuccessComplete(true)} onPlaybackBlocked={pause} />}
        </SignalScreenContent></div>
        {stage !== 'entry' && <div className="signal-home-indicator" />}
        {playing && cursor?.stage === stage && <div className={`signal-demo-cursor${cursor.click ? ' signal-demo-click' : ''}`} style={{ left: cursor.x, top: cursor.y }} aria-hidden="true"><span className="signal-demo-ripple" /><svg width="28" height="34" viewBox="0 0 28 34" fill="none"><path d="M3 2L24 20L14 21L10 31L3 2Z" fill="white" stroke="#17172b" strokeWidth="2" strokeLinejoin="round" /></svg></div>}
      <SignalSheet open={!!sheet} title={sheet === 'legal' ? 'Referência legal do protótipo' : sheet === 'date' ? 'Escolha a data de vencimento' : 'Onde você quer receber seu cartão?'} onClose={() => setSheet(null)} lang="pt-BR" large={sheet === 'address'}>{sheet === 'legal' ? <SignalLegalReference portuguese href={`${figma}?node-id=${variant.node}`} /> : <>      {sheet === 'date' ? <><p>Você vai ter até este dia de cada mês para pagar sua fatura sem juros.</p>{['1', '7', '8', '15'].map(value => <label key={value}><input type="radio" name="br-day" checked={day === value} onChange={() => { setDay(value); setSheet(null) }} />Dia {value}</label>)}</> : <>{addresses.map(value => <label key={value}><input type="radio" name="br-address" checked={address === value} onChange={() => { setAddress(value); setSheet(null) }} />{value}</label>)}{newAddress === null ? <button className="signal-add-address" type="button" onClick={() => setNewAddress('')}>＋ Adicionar outro endereço →</button> : <form onSubmit={e => { e.preventDefault(); if (newAddress.trim()) { setAddress(newAddress.trim()); setSheet(null); setNewAddress(null) } }}><label className="signal-new-address">Outro endereço<input required value={newAddress} onChange={e => setNewAddress(e.target.value)} /></label><button className="signal-primary" type="submit">Salvar endereço</button></form>}</>}
</>}</SignalSheet></div>
    </SignalPhoneViewport>
    <p className="signal-playback-status" role="status">{stage === 'success' && successComplete ? `Recorrido finalizado · ${overlimit ? 'Con crédito emergencial' : 'Solo tarjeta'}${variant.id === 'trial' && trial ? ' · Con Meli+' : ''}` : playing ? 'Reproducción automática · Simulación' : 'En pausa · Podés explorar o reanudar'}</p>
    {stage === 'onboarding' && <p className="signal-playback-status">El video original de esta pantalla está pendiente de incorporar. <a href={`${figma}?node-id=${variant.node}`} target="_blank" rel="noreferrer">Ver animación en Figma ↗</a></p>}
    {stage === 'processing' && !playing && <button className="signal-external-next" type="button" onClick={() => { setStage('success'); if (!reduced) play() }}>Ver confirmación</button>}
    {stage === 'onboarding' && <button className="signal-external-next" type="button" onClick={() => { pause(); setStage('review') }}>Avanzar a la revisión</button>}

  </>
}

export function SignalBrazilPrototypeGallery() {
  const [active, setActive] = useState<Variant | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = dialogRef.current
    if (active && dialog && !dialog.open) dialog.showModal()
    if (!active && dialog?.open) dialog.close()
  }, [active])
  return <div className="mt-12" aria-labelledby="signal-brazil-title">
    <h3 id="signal-brazil-title" className="text-lg font-semibold text-neutral-900">Mobile - Brasil (MLB) . Mercado Pago</h3>
    <p className="mt-2 text-sm text-neutral-600">BAU, Free Trial y Meli+ con beneficio personalizado, revisión y oferta opcional de crédito emergencial. Reproducción automática con cursor, pausa y navegación manual. Todos los datos y las selecciones son simulados.</p>
    <div className="signal-gallery">{variants.map(variant => <article key={variant.id}><h4>{variant.title}</h4><p>{variant.description}</p><div className="signal-gallery-preview signal-br-gallery-preview"><SignalHomePreview brazil><BrazilMiniCard /></SignalHomePreview></div><button className="signal-open-prototype" type="button" onClick={() => setActive(variant)}>Reproducir {variant.title}</button><div className="signal-source-links"><a href={`${figma}?node-id=${variant.node}`} target="_blank" rel="noreferrer">Flujo en Figma ↗</a></div></article>)}</div>
    <p className="mt-4 text-xs text-neutral-500">Confirmación con el video original de Figma, pausa y repetición. El video original de onboarding todavía está pendiente de incorporar.</p>
    <dialog ref={dialogRef} className="signal-proto-dialog signal-br-dialog" aria-label={`Prototipo Signal Personalizado MLB ${active?.title ?? ''}`} onCancel={() => setActive(null)} onClick={e => { if (e.target === e.currentTarget) setActive(null) }}>
      <div className="signal-dialog-header"><h3>{active?.title} · MLB · Mercado Pago</h3><button type="button" onClick={() => setActive(null)}>Cerrar</button></div>
      {active && <BrazilFlow key={active.id} variant={active} />}
    </dialog>
  </div>
}
