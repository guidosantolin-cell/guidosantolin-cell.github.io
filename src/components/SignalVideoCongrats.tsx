import { useEffect, useRef, useState } from 'react'

const assets = '/case-studies/signal-personalizado/assets/video'

/** Original FESTEJO media for each market; completion follows the media, never a timeout. */
export function SignalVideoCongrats({ playing, onComplete, onPlaybackBlocked, market = 'mlm' }: {
  market?: 'mlm' | 'mlb' | 'mla' | 'mlc'
  playing: boolean
  onComplete: () => void
  onPlaybackBlocked?: () => void
}) {
  // Confirmed shared Figma video hash: 601869106264c2e4bc95d97c6b47dd2e667649f9.
  const mediaMarket = market === 'mlc' ? 'mla' : market
  const brazil = market === 'mlb'
  const video = useRef<HTMLVideoElement>(null)
  const [ready, setReady] = useState(false)
  const [buffering, setBuffering] = useState(true)
  const [failed, setFailed] = useState(false)
  const [ended, setEnded] = useState(false)
  const [durationMs, setDurationMs] = useState(9033.333)
  const blocked = useRef(onPlaybackBlocked)
  useEffect(() => { blocked.current = onPlaybackBlocked }, [onPlaybackBlocked])
  const running = playing && ready && !buffering && !failed && !ended

  useEffect(() => {
    const media = video.current
    if (!media) return
    if (!playing || failed) { media.pause(); return }
    if (!ready || media.ended) return
    let cancelled = false
    void media.play().catch(() => { if (!cancelled) blocked.current?.() })
    return () => { cancelled = true }
  }, [playing, ready, failed])

  return <div className={`signal-video-onboarding signal-video-congrats signal-video-congrats-${market}`} data-playing={running} data-ended={ended} data-failed={failed} aria-busy={!ready && !failed}>
    <video ref={video} className="signal-onboarding-video" muted playsInline preload="auto"
      poster={`${assets}/${mediaMarket}-congrats-poster.png`} aria-label={brazil ? "Vídeo de confirmação do seu cartão de crédito Mercado Pago" : "Video de confirmación de tu tarjeta de crédito Mercado Pago"}
      onLoadedData={event => { setReady(true); if (Number.isFinite(event.currentTarget.duration)) setDurationMs(event.currentTarget.duration * 1000) }}
      onPlaying={() => setBuffering(false)} onWaiting={() => setBuffering(true)}
      onEnded={() => { setEnded(true); onComplete() }} onError={() => { setFailed(true); blocked.current?.() }}>
      <source src={`${assets}/${mediaMarket}-congrats.mp4`} type="video/mp4" />
    </video>
    <h4 className="signal-video-title signal-congrats-title">{market === 'mla' ? "¡Listo! Ya podés comprar online y pagar con QR" : brazil ? "Pronto! Você já tem seu cartão de crédito" : "¡Listo! Ya tienes tu tarjeta de crédito"}</h4>
    <p className="signal-video-subtitle signal-congrats-subtitle">{market === 'mla' || market === 'mlc' ? "Pronto recibirás tu tarjeta física." : brazil ? "Use seu cartão virtual enquanto entregamos seu cartão físico." : "Usa tu tarjeta digital mientras te entregamos tu tarjeta física."}</p>
    <div className="signal-video-progress" aria-hidden="true"><span style={{ animationDuration: `${durationMs}ms` }} /></div>
    {failed && <p className="signal-video-error" role="alert">No se pudo cargar el video de confirmación. Podés reiniciar el recorrido para volver a intentarlo.</p>}
  </div>
}
