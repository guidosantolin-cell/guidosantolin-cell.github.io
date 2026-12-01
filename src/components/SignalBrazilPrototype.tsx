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
const stageNames: Record<Stage, string> = { entry: '1. Minicard', onboarding: '2. Onboarding', review: '3. Revisión y confirmación', overlimit: '4. Crédito emergencial', processing: '5. Preparación', success: '6. Confirmación' }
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
      <div className="signal-mini-footer"><Asset name="benefits" /><p><strong>Até 20% OFF</strong> na sua próxima compra</p>{onStart ? <button data-br-target="request" type="button" onClick={onStart}>Pedir cartão</button> : <span className="signal-mini-action">Pedir cartão</span>}</div>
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
  const [playing, setPlaying] = useState(true)
  const [accepted, setAccepted] = useState(false)
  const [trial, setTrial] = useState(false)
  const [overlimit, setOverlimit] = useState(false)
  const [day, setDay] = useState('1')
  const [address, setAddress] = useState(addresses[0])
  const [sheet, setSheet] = useState<'date' | 'address' | null>(null)
  const [newAddress, setNewAddress] = useState<string | null>(null)
  const [cursor, setCursor] = useState<{ stage: Stage; x: number; y: number; click: boolean } | null>(null)
  const [scale, setScale] = useState(1)
  const hostRef = useRef<HTMLDivElement>(null)
  const phoneRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const sheetRef = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const host = hostRef.current
    const resize = () => setScale(Math.min(1, (host?.clientWidth ?? 360) / 360, Math.max(240, window.innerHeight - 160) / 800))
    resize()
    const observer = new ResizeObserver(resize)
    if (host) observer.observe(host)
    window.addEventListener('resize', resize)
    return () => { observer.disconnect(); window.removeEventListener('resize', resize) }
  }, [])
  useEffect(() => { scrollRef.current?.scrollTo({ top: 0 }) }, [stage])
  useEffect(() => {
    const dialog = sheetRef.current
    if (sheet && dialog && !dialog.open) dialog.showModal()
    if (!sheet && dialog?.open) dialog.close()
  }, [sheet])
  useEffect(() => {
    const hide = () => { if (document.hidden) setPlaying(false) }
    document.addEventListener('visibilitychange', hide)
    return () => document.removeEventListener('visibilitychange', hide)
  }, [])
  useEffect(() => {
    if (stage === 'processing') {
      const timer = setTimeout(() => setStage('success'), 2200)
      return () => clearTimeout(timer)
    }
    if (!playing || sheet) return
    const timers: ReturnType<typeof setTimeout>[] = []
    const after = (time: number, action: () => void) => timers.push(setTimeout(action, time))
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
      after(1800, () => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }))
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
      after(1800, () => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }))
      after(2800, () => point('continue'))
      after(4200, () => point('continue', true))
      after(4900, () => { setOverlimit(false); setStage('processing') })
    }
    return () => timers.forEach(clearTimeout)
  }, [playing, sheet, stage, variant.id])
  const reset = () => {
    setStage('entry'); setPlaying(true); setAccepted(false); setTrial(false); setOverlimit(false)
    setDay('1'); setAddress(addresses[0]); setSheet(null); setNewAddress(null); setCursor(null)
  }
  return <>
    <div className="signal-flow-tools"><p aria-live="polite">{stageNames[stage]}</p><div className="signal-playback-controls">{stage !== 'success' && <button type="button" onClick={() => setPlaying(value => !value)}>{playing ? 'Pausar' : 'Reproducir'}</button>}<button type="button" onClick={reset}>Reiniciar</button></div></div>
    <div ref={hostRef} className="signal-br-host"><div className="signal-br-viewport" style={{ width: 360 * scale, height: 800 * scale }}>
      <div ref={phoneRef} className={`signal-mobile signal-br-phone signal-br-stage-${stage}`} data-br-stage={stage} data-br-variant={variant.id} lang="pt-BR" style={{ transform: `scale(${scale})` }} onPointerDownCapture={() => setPlaying(false)} onKeyDownCapture={() => setPlaying(false)}>
        {stage !== 'entry' && <div className="signal-status"><span>9:30</span><div><Asset name="wifi" /><Asset name="signal" /><Asset name="battery" /></div></div>}
        <div className="signal-screen-scroll" ref={scrollRef}>
          {stage === 'entry' && <div className="signal-entry"><BrazilMiniCard onStart={() => setStage('onboarding')} onBenefits={() => setStage('review')} /></div>}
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
            <div className="signal-br-actions"><label className="signal-legal"><input data-br-target="terms" type="checkbox" checked={accepted} onChange={e => setAccepted(e.target.checked)} /><span>Autorizo a consulta ao SCR, solicito o cartão de crédito e aceito os <span className="signal-legal-link">Termos e condições{variant.id === 'trial' ? '' : '.'}</span>{variant.id === 'trial' && <> do produto e do <span className="signal-legal-link">Meli+.</span></>}</span></label><button className="signal-primary" data-br-target="submit" type="button" disabled={!accepted} onClick={() => setStage('overlimit')}>Pedir cartão grátis</button></div>
          </div>}
          {stage === 'overlimit' && <div className="signal-br-overlimit"><OverlimitImage /><h4>Não fique na mão: ative seu crédito emergencial</h4><div className="signal-br-overlimit-rows"><p><Asset brazil name="imgPhysicalCard" />Faça compras que excedam seu limite.</p><p><span className="signal-br-payment"><Asset brazil name="payment" /></span>Pague R$ 14,90 só no mês que usar.</p><p><Asset brazil name="imgDefer" />Sujeito a análise de crédito.</p></div><div className="signal-br-overlimit-actions"><button className="signal-primary" type="button" onClick={() => { setOverlimit(true); setStage('processing') }}>Ativar crédito emergencial</button><button className="signal-primary signal-br-secondary" data-br-target="continue" type="button" onClick={() => { setOverlimit(false); setStage('processing') }}>Continuar só com o cartão</button></div></div>}
          {stage === 'processing' && <div className="signal-br-processing" role="status" aria-label="Preparando seu cartão"><div className="signal-br-progress" /></div>}
          {stage === 'success' && <div className="signal-success signal-br-success" role="status"><h4>Pronto! Você já tem<br />seu cartão de crédito</h4><p>Use seu cartão virtual enquanto entregamos seu cartão físico.</p></div>}
        </div>
        {stage !== 'entry' && <div className="signal-home-indicator" />}
        {playing && cursor?.stage === stage && <div className={`signal-demo-cursor${cursor.click ? ' signal-demo-click' : ''}`} style={{ left: cursor.x, top: cursor.y }} aria-hidden="true"><span className="signal-demo-ripple" /><svg width="28" height="34" viewBox="0 0 28 34" fill="none"><path d="M3 2L24 20L14 21L10 31L3 2Z" fill="white" stroke="#17172b" strokeWidth="2" strokeLinejoin="round" /></svg></div>}
      </div>
    </div></div>
    <p className="signal-playback-status" role="status">{stage === 'success' ? `Recorrido finalizado · ${overlimit ? 'Con crédito emergencial' : 'Solo tarjeta'}${variant.id === 'trial' && trial ? ' · Con Meli+' : ''}` : playing ? 'Reproducción automática · Simulación' : 'En pausa · Podés explorar o reanudar'}</p>
    {stage === 'onboarding' && <button className="signal-external-next" type="button" onClick={() => { setPlaying(false); setStage('review') }}>Avanzar a la revisión</button>}
    <dialog ref={sheetRef} className="signal-sheet" lang="pt-BR" aria-label={sheet === 'date' ? 'Escolha a data de vencimento' : 'Onde você quer receber seu cartão?'} onCancel={e => { e.stopPropagation(); setSheet(null) }}>
      <div className="signal-sheet-handle" /><h4>{sheet === 'date' ? 'Escolha a data de vencimento' : 'Onde você quer receber seu cartão?'}</h4>
      {sheet === 'date' ? <><p>Você vai ter até este dia de cada mês para pagar sua fatura sem juros.</p>{['1', '7', '8', '15'].map(value => <label key={value}><input type="radio" name="br-day" checked={day === value} onChange={() => { setDay(value); setSheet(null) }} />Dia {value}</label>)}</> : <>{addresses.map(value => <label key={value}><input type="radio" name="br-address" checked={address === value} onChange={() => { setAddress(value); setSheet(null) }} />{value}</label>)}{newAddress === null ? <button className="signal-add-address" type="button" onClick={() => setNewAddress('')}>＋ Adicionar outro endereço →</button> : <form onSubmit={e => { e.preventDefault(); if (newAddress.trim()) { setAddress(newAddress.trim()); setSheet(null); setNewAddress(null) } }}><label className="signal-new-address">Outro endereço<input required value={newAddress} onChange={e => setNewAddress(e.target.value)} /></label><button className="signal-primary" type="submit">Salvar endereço</button></form>}</>}
      <button className="signal-sheet-close" type="button" onClick={() => setSheet(null)}>Fechar</button>
    </dialog>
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
    <div className="signal-gallery">{variants.map(variant => <article key={variant.id}><h4>{variant.title}</h4><p>{variant.description}</p><div className="signal-gallery-preview signal-br-gallery-preview"><BrazilMiniCard /></div><button className="signal-open-prototype" type="button" onClick={() => setActive(variant)}>Reproducir {variant.title}</button><div className="signal-source-links"><a href={`${figma}?node-id=${variant.node}`} target="_blank" rel="noreferrer">Flujo en Figma ↗</a></div></article>)}</div>
    <p className="mt-4 text-xs text-neutral-500">Onboarding y congrats: adaptación de contenido. Los videos originales no están incluidos; consultá los flujos de Figma para ver esas animaciones.</p>
    <dialog ref={dialogRef} className="signal-proto-dialog signal-br-dialog" aria-label={`Prototipo Signal Personalizado MLB ${active?.title ?? ''}`} onCancel={() => setActive(null)} onClick={e => { if (e.target === e.currentTarget) setActive(null) }}>
      <div className="signal-dialog-header"><h3>{active?.title} · MLB · Mercado Pago</h3><button type="button" onClick={() => setActive(null)}>Cerrar</button></div>
      {active && <BrazilFlow key={active.id} variant={active} />}
    </dialog>
  </div>
}
