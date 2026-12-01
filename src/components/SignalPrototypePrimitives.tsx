import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode, RefObject } from 'react'

export function SignalPhoneViewport({ children, preview = false }: { children: ReactNode; preview?: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  useLayoutEffect(() => {
    if (preview) return
    const element = host.current
    const resize = () => setScale(Math.min(1, (element?.clientWidth ?? 376) / 376, Math.max(200, window.innerHeight - 220) / 816))
    resize()
    const observer = new ResizeObserver(resize)
    if (element) observer.observe(element)
    window.addEventListener('resize', resize)
    return () => { observer.disconnect(); window.removeEventListener('resize', resize) }
  }, [preview])
  const phone = <div className="signal-phone-shell">{children}</div>
  if (preview) return phone
  return <div ref={host} className="signal-phone-host"><div className="signal-phone-window" style={{ width: 376 * scale, height: 816 * scale }}><div className="signal-phone-canvas" style={{ transform: `scale(${scale})` }}>{phone}</div></div></div>
}

const stageOrder = ['entry', 'onboarding', 'review', 'overlimit', 'processing', 'success']
export function SignalScreenContent({ stage, scrollRef, reduced, children }: { stage: string; scrollRef: RefObject<HTMLDivElement | null>; reduced: boolean; children: ReactNode }) {
  const stack = useRef<HTMLDivElement>(null)
  const snapshot = useRef<{ stage: string; html: string; top: number; background: string } | null>(null)
  const cleanup = useRef<(() => void) | null>(null)
  useLayoutEffect(() => {
    const element = scrollRef.current, parent = stack.current
    if (!element || !parent) return
    if (reduced) cleanup.current?.()
    const old = snapshot.current
    if (old && old.stage !== stage) {
      cleanup.current?.()
      element.scrollTop = 0
      if (!reduced) {
        const direction = stageOrder.indexOf(stage) < stageOrder.indexOf(old.stage) ? -1 : 1
        // The outgoing layer is an inert DOM snapshot of our own rendered UI.
        // It contains no event handlers and never receives focus or form input.
        const outgoing = document.createElement('div')
        outgoing.className = 'signal-screen-exit'
        outgoing.inert = true
        outgoing.setAttribute('aria-hidden', 'true')
        outgoing.style.background = old.background
        outgoing.innerHTML = old.html
        outgoing.querySelectorAll('[id],[name]').forEach(node => { node.removeAttribute('id'); node.removeAttribute('name') })
        parent.append(outgoing)
        outgoing.scrollTop = old.top
        const animations = [
          outgoing.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-direction * 50}%)` }], { duration: 150, easing: 'cubic-bezier(0.3,0,0.8,0.15)', fill: 'both' }),
          outgoing.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, easing: 'linear', fill: 'both' }),
          element.animate([{ transform: `translateX(${direction * 50}%)` }, { transform: 'translateX(0)' }], { duration: 200, delay: 100, easing: 'cubic-bezier(0.05,0.7,0.1,1)', fill: 'both' }),
          element.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 100, easing: 'linear', fill: 'both' }),
        ]
        const finish = () => { outgoing.remove(); animations.forEach(animation => animation.cancel()) }
        const timer = setTimeout(finish, 300)
        cleanup.current = () => { clearTimeout(timer); finish() }
      }
    }
    const remember = () => { snapshot.current = { stage, html: element.innerHTML, top: element.scrollTop, background: getComputedStyle(element.closest('.signal-mobile') ?? element).backgroundColor } }
    remember()
    element.addEventListener('scroll', remember, { passive: true })
    return () => element.removeEventListener('scroll', remember)
  }, [stage, children, reduced, scrollRef])
  useEffect(() => () => cleanup.current?.(), [])
  return <div ref={stack} className="signal-screen-stack"><div ref={scrollRef} className="signal-screen-scroll">{children}</div></div>
}

export function SignalSheet({ open, title, onClose, children, lang, large = false }: { open: boolean; title: string; onClose: () => void; children: ReactNode; lang: string; large?: boolean }) {
  const panel = useRef<HTMLDivElement>(null)
  const [content, setContent] = useState({ title, children })
  if (open && (content.title !== title || content.children !== children)) setContent({ title, children })
  useLayoutEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    panel.current?.focus({ preventScroll: true })
    return () => { if (previous?.isConnected) previous.focus({ preventScroll: true }) }
  }, [open])
  return <div className="signal-sheet-layer" data-open={open} data-size={large ? 'xl' : 'medium'} aria-hidden={!open} inert={!open}>
    <button type="button" className="signal-sheet-scrim" tabIndex={-1} aria-label={lang === 'pt-BR' ? 'Fechar painel' : 'Cerrar panel'} onClick={onClose} />
    <div ref={panel} className="signal-sheet" role="dialog" aria-modal="true" aria-label={content.title} tabIndex={-1} lang={lang} onKeyDown={event => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onClose() }
      if (event.key === 'Tab') {
        const controls = Array.from(panel.current?.querySelectorAll<HTMLElement>('a[href],button,input,textarea,select,[tabindex="0"]') ?? []).filter(element => !element.hasAttribute('disabled'))
        const first = controls[0], last = controls.at(-1)
        if (event.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) { event.preventDefault(); last?.focus() }
        else if (!event.shiftKey && (document.activeElement === last || document.activeElement === panel.current)) { event.preventDefault(); first?.focus() }
      }
    }}>
      <div className="signal-sheet-handle" /><h4>{content.title}</h4>
      {content.children}
      <button type="button" className="signal-sheet-close" onClick={onClose}>{lang === 'pt-BR' ? 'Fechar' : 'Cerrar'}</button>
    </div>
  </div>
}

export function SignalLegalLink({ children, onOpen }: { children: ReactNode; onOpen: () => void }) {
  return <button type="button" className="signal-legal-link" onClick={event => { event.preventDefault(); event.stopPropagation(); onOpen() }}>{children}</button>
}

export function SignalLegalReference({ href, portuguese = false }: { href: string; portuguese?: boolean }) {
  return <div className="signal-legal-reference"><p>{portuguese ? 'Esta demonstração não inclui os documentos legais. Os textos exibidos são exemplos do fluxo de design.' : 'Esta demostración no incluye los documentos legales. Los textos mostrados son ejemplos del flujo de diseño.'}</p><a href={href} target="_blank" rel="noreferrer">{portuguese ? 'Consultar referência no Figma ↗' : 'Consultar referencia en Figma ↗'}</a></div>
}
