import { useEffect, useRef, useState } from 'react'
import { useDemoTimeline } from './signalPlayback'

const assets = '/case-studies/signal-personalizado/assets'

/** Original Figma reveal; overlays follow its 2s delay and 5s screen duration. */
export function SignalVideoOnboarding({ playing, onComplete, onSkip, onPlaybackBlocked, market = 'mlm' }: {
  market?: 'mlm' | 'mla' | 'mlc'
  playing: boolean
  onComplete: () => void
  onSkip: () => void
  onPlaybackBlocked?: () => void
}) {
  // The Chile handoff uses the same original REVEAL MLA video (bc7305f0…).
  const mediaMarket = market === 'mlc' ? 'mla' : market
  const video = useRef<HTMLVideoElement>(null)
  const [ready, setReady] = useState(false)
  const [buffering, setBuffering] = useState(true)
  const [failed, setFailed] = useState(false)
  const blocked = useRef(onPlaybackBlocked)
  useEffect(() => { blocked.current = onPlaybackBlocked }, [onPlaybackBlocked])
  const running = playing && ready && !buffering && !failed

  useEffect(() => {
    const media = video.current
    if (!media) return
    if (!playing || failed) { media.pause(); return }
    // Holding the final frame must not replay the reveal when resuming.
    if (!ready || media.ended) return
    let cancelled = false
    void media.play().catch(() => { if (!cancelled) blocked.current?.() })
    return () => { cancelled = true }
  }, [playing, ready, failed])

  useDemoTimeline(`${market}-onboarding-video`, running, () => [{ at: 5000, run: onComplete }])

  return <div className={`signal-video-onboarding signal-video-onboarding-${market}`} data-playing={running} aria-busy={!ready && !failed}>
    <video ref={video} className="signal-onboarding-video" muted playsInline preload="auto"
      poster={`${assets}/video/${mediaMarket}-reveal-poster.png`} aria-label="Presentación animada de la tarjeta de crédito Mercado Pago"
      onLoadedData={() => setReady(true)} onPlaying={() => setBuffering(false)} onWaiting={() => setBuffering(true)}
      onError={() => { setFailed(true); blocked.current?.() }}>
      <source src={`${assets}/video/${mediaMarket}-reveal.mp4`} type="video/mp4" />
    </video>
    <button type="button" className="signal-icon-button signal-skip" aria-label="Omitir presentación" onClick={onSkip}><img src={`${assets}/close.svg`} alt="" /></button>
    <h4 className="signal-video-title">{market === 'mlc' ? <>Hasta 50% OFF en tu<br />próxima compra</> : market === 'mla' ? <>Hasta 50% OFF en<br />tienda online de Jumbo</> : 'Hasta 50% OFF en tenis Reebook'}</h4>
    <p className="signal-video-subtitle">{market === 'mlc' ? 'Beneficio exclusivo: 17 y 28 de noviembre' : market === 'mla' ? 'Beneficio exclusivo todos los lunes.' : 'Beneficio exclusivo lunes y jueves.'}</p>
    <div className="signal-video-progress" aria-hidden="true"><span /></div>
    {failed && <p className="signal-video-error" role="alert">No se pudo cargar el video. Podés omitir la presentación y continuar.</p>}
  </div>
}
