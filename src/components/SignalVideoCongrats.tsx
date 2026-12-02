import { useEffect, useRef, useState } from 'react'

const assets = '/case-studies/signal-personalizado/assets/video'

/** Original FESTEJO MLM 2026; completion follows the media, never a timeout. */
export function SignalVideoCongrats({ playing, onComplete, onPlaybackBlocked }: {
  playing: boolean
  onComplete: () => void
  onPlaybackBlocked?: () => void
}) {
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

  return <div className="signal-video-onboarding signal-video-congrats" data-playing={running} data-ended={ended} data-failed={failed} aria-busy={!ready && !failed}>
    <video ref={video} className="signal-onboarding-video" muted playsInline preload="auto"
      poster={`${assets}/mlm-congrats-poster.png`} aria-label="Video de confirmación de tu tarjeta de crédito Mercado Pago"
      onLoadedData={event => { setReady(true); if (Number.isFinite(event.currentTarget.duration)) setDurationMs(event.currentTarget.duration * 1000) }}
      onPlaying={() => setBuffering(false)} onWaiting={() => setBuffering(true)}
      onEnded={() => { setEnded(true); onComplete() }} onError={() => { setFailed(true); blocked.current?.() }}>
      <source src={`${assets}/mlm-congrats.mp4`} type="video/mp4" />
    </video>
    <h4 className="signal-video-title signal-congrats-title">¡Listo! Ya tienes tu tarjeta de crédito</h4>
    <p className="signal-video-subtitle signal-congrats-subtitle">Usa tu tarjeta digital mientras te entregamos tu tarjeta física.</p>
    <div className="signal-video-progress" aria-hidden="true"><span style={{ animationDuration: `${durationMs}ms` }} /></div>
    {failed && <p className="signal-video-error" role="alert">No se pudo cargar el video de confirmación. Podés reiniciar el recorrido para volver a intentarlo.</p>}
  </div>
}
