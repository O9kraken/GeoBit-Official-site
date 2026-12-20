'use client'

import { useId, useRef, useState } from 'react'

export function ScrollCover({ cover, full, title }: { cover: string; full: string; title: string }) {
  const [open, setOpen] = useState(false)
  const [failed, setFailed] = useState(false)
  const frame = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const id = useId()

  function close() {
    setOpen(false)
    toggle.current?.focus({ preventScroll: true })
  }

  return (
    <div className="pf-single-cover pf-preview" onKeyDown={e => {
      if (open && e.key === 'Escape') close()
    }}>
      <div className="pf-preview__frame" ref={frame} id={id} tabIndex={open ? 0 : -1}
        role="region" aria-label={open ? 'Прокрутка сайта. Escape — закрыть' : 'Обложка проекта'}>
        <img src={cover} alt={title} width={1600} height={820} />
        {open && <img className="pf-preview__full" src={full} alt={`Вся страница сайта ${title}`}
          width={1600} height={12690} decoding="async"
          onError={() => { setFailed(true); close() }} />}
      </div>
      <button type="button" className="pf-preview__toggle" ref={toggle} aria-controls={id} aria-expanded={open}
        onClick={() => {
          if (open) return close()
          setFailed(false)
          setOpen(true)
          frame.current?.focus({ preventScroll: true })
        }}>
        <i className={open ? 'fas fa-times' : 'fas fa-arrows-alt-v'} aria-hidden="true" />
        {open ? 'Закрыть' : failed ? 'Загрузить ещё раз' : 'Нажми, чтобы посмотреть полностью'}
      </button>
    </div>
  )
}
