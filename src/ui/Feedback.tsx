import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'
import './feedback.css'

type Message = { text: string; detail?: string; tone: 'saved' | 'neutral' | 'error' }
const eventName = 'beyond-play:feedback'

export function notify(message: Message) {
  window.dispatchEvent(new CustomEvent(eventName, { detail: message }))
}

export function Feedback() {
  const [message, setMessage] = useState<Message>()
  const origin = useRef<HTMLElement | null>(null)
  const popup = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function show(event: Event) {
      origin.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      setMessage((event as CustomEvent<Message>).detail)
    }
    window.addEventListener(eventName, show)
    return () => window.removeEventListener(eventName, show)
  }, [])

  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => {
      if (!popup.current?.matches(':focus-within')) setMessage(undefined)
    }, 3400)
    return () => window.clearTimeout(timer)
  }, [message])

  function close() {
    if (popup.current?.contains(document.activeElement)) origin.current?.focus({ preventScroll: true })
    setMessage(undefined)
  }

  return <div className="feedback-region" ref={popup} data-tone={message?.tone}>
    <div role="status" aria-atomic="true">
      {message && <>
        <strong>{message.text}{message.tone === 'saved' && <Icon name="heart" />}</strong>
        {message.detail && <small>{message.detail}</small>}
      </>}
    </div>
    {message && <button type="button" aria-label="关闭提示" onClick={close}>×</button>}
  </div>
}
