'use client'
import { useNav } from '@payloadcms/ui'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { CommandK } from './CommandK'

export type NavItem = { label: string; href: string; icon: string; hint?: string; badge: number; hot: boolean }
export type NavGroup = { id: string; label: string; items: NavItem[]; sub: { id: string; label: string; items: NavItem[] }[] }

/** Линейные иконки (рисунок как у Lucide), цвет — текущий цвет текста */
const P: Record<string, string> = {
  grid: 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z',
  inbox: 'M22 12h-6l-2 3h-4l-2-3H2M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z',
  target: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  clipboard: 'M9 2h6v4H9zM16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 12h6M9 16h4',
  signature: 'M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2zM14 2v6h6M8 17c1.5-2 2.5-2 3 0s1.5 2 3 0 2-1 2 0',
  mail: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 7l-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7',
  gauge: 'M12 14l4-4M3.34 19a10 10 0 1 1 17.32 0',
  home: 'm3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10',
  layout: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM3 9h18M9 21V9',
  scale: 'M12 3v18M5 21h14M3 7h18M6 7l-3 7a3 3 0 0 0 6 0zM18 7l-3 7a3 3 0 0 0 6 0z',
  pen: 'M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z',
  briefcase: 'M4 7h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zM16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16',
  image: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM9 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM21 15l-3.09-3.09a2 2 0 0 0-2.82 0L6 21',
  pin: 'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0ZM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  star: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  images: 'M18 22H4a2 2 0 0 1-2-2V6M22 13l-1.3-1.3a2 2 0 0 0-2.8 0L12 18M12 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z',
  tag: 'M12 2H2v10l9.29 9.29a2.41 2.41 0 0 0 3.42 0l6.58-6.58a2.41 2.41 0 0 0 0-3.42zM7 7h.01',
  bell: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0',
  sparkles: 'M12 3l1.9 5.8L20 10.7l-6.1 1.9L12 18.4l-1.9-5.8L4 10.7l6.1-1.9zM5 3v4M3 5h4M19 17v4M17 19h4',
  copy: 'M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2zM4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2',
  card: 'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM2 10h20M6 15h4',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
  menu: 'M4 6h16M4 12h16M4 18h16',
  calc: 'M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM8 6h8M16 14v4M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M8 18h.01M12 18h.01',
  redirect: 'M15 14l5-5-5-5M4 20v-7a4 4 0 0 1 4-4h12',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  history: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l4 2',
  globe: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20',
  palette: 'M12 22a10 10 0 1 1 10-10c0 3-2.5 5.5-5.5 5.5h-2a1.65 1.65 0 0 0-1.2 2.8A1.65 1.65 0 0 1 12 22zM7.5 11.5h.01M10.5 7.5h.01M15.5 8.5h.01',
  chevron: 'm6 9 6 6 6-6',
  phone: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z',
  send: 'M22 2 11 13M22 2l-7 20-4-9-9-4z',
  chat: 'M7.9 20A9 9 0 1 0 4 16.1L2 22z',
  ban: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM4.9 4.9l14.2 14.2',
  undo: 'M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
  link: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71',
}

export function Ico({ name, size = 18 }: { name: string; size?: number }) {
  return (
    <svg className="gb-ico" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={P[name] || P.layout} />
    </svg>
  )
}

const KEY = 'gb-nav-v2'
type Saved = { closed?: string[]; navClosed?: boolean }
const load = (): Saved => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}')
  } catch {
    return {}
  }
}
const save = (s: Saved) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {}
}

/** Группы, свёрнутые по умолчанию: настройки нужны редко */
const COLLAPSED = ['sales-setup', 'site-setup', 'tax']

export function SideNavClient({ groups, role, name }: { groups: NavGroup[]; role: string; name: string }) {
  const path = usePathname() || ''
  const { navOpen, setNavOpen, hydrated } = useNav()
  const [closed, setClosed] = useState<string[]>(COLLAPSED)
  const ready = useRef(false)

  const isActive = (href: string) => (href === '/admin' ? path === '/admin' || path === '/admin/' : path === href || path.startsWith(href + '/'))

  // свёрнутые группы — из прошлого визита; группа с открытой страницей всегда раскрыта
  useEffect(() => {
    const s = load()
    const base = s.closed || COLLAPSED
    const open = new Set<string>()
    for (const g of groups) {
      if (g.items.some((i) => isActive(i.href))) open.add(g.id)
      for (const sg of g.sub) if (sg.items.some((i) => isActive(i.href))) (open.add(g.id), open.add(sg.id))
    }
    setClosed(base.filter((id) => !open.has(id)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path])

  // Payload прячет меню на экранах до 1440 px — у большинства ноутбуков. Открываем его, если человек сам не закрывал
  useEffect(() => {
    if (!hydrated) return
    const t = setTimeout(() => {
      if (window.innerWidth >= 1024 && !load().navClosed) setNavOpen(true)
      ready.current = true
    }, 60)
    return () => clearTimeout(t)
  }, [hydrated, setNavOpen])
  useEffect(() => {
    if (!ready.current || window.innerWidth < 1024) return
    save({ ...load(), navClosed: !navOpen })
  }, [navOpen])

  const toggle = (id: string) =>
    setClosed((c) => {
      const next = c.includes(id) ? c.filter((x) => x !== id) : [...c, id]
      save({ ...load(), closed: next })
      return next
    })

  const link = (i: NavItem) => {
    const on = isActive(i.href)
    return (
      <a key={i.href} href={i.href} className={`gb-sn__link${on ? ' is-on' : ''}`} aria-current={on ? 'page' : undefined} title={i.hint || i.label}>
        <Ico name={i.icon} />
        <span className="gb-sn__label">{i.label}</span>
        {i.badge > 0 && <b className={`gb-sn__badge${i.hot ? ' is-hot' : ''}`}>{i.badge}</b>}
      </a>
    )
  }

  return (
    <div className="gb-sn">
      <CommandK />
      <a href="/admin" className={`gb-sn__link gb-sn__home${isActive('/admin') ? ' is-on' : ''}`}>
        <Ico name="grid" />
        <span className="gb-sn__label">Панель</span>
      </a>
      {groups.map((g) => {
        const open = !closed.includes(g.id)
        const total = g.items.reduce((a, i) => a + i.badge, 0)
        return (
          <section key={g.id} className={`gb-sn__group${open ? ' is-open' : ''}`}>
            <button type="button" className="gb-sn__head" aria-expanded={open} onClick={() => toggle(g.id)}>
              <span>{g.label}</span>
              {!open && total > 0 && <b className="gb-sn__dot" aria-label={`Ждут действия: ${total}`} />}
              <Ico name="chevron" size={14} />
            </button>
            {open && (
              <div className="gb-sn__items">
                {g.items.map(link)}
                {g.sub.map((s) => {
                  const so = !closed.includes(s.id)
                  return (
                    <div key={s.id} className="gb-sn__sub">
                      <button type="button" className="gb-sn__subhead" aria-expanded={so} onClick={() => toggle(s.id)}>
                        <Ico name="tag" />
                        <span className="gb-sn__label">{s.label}</span>
                        <Ico name="chevron" size={14} />
                      </button>
                      {so && <div className="gb-sn__subitems">{s.items.map(link)}</div>}
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        )
      })}
      <div className="gb-sn__foot">
        <a href="/" target="_blank" rel="noopener" title="Открыть сайт в новой вкладке">
          <Ico name="globe" size={16} /> Сайт
        </a>
        <a href="/admin/account" title={`${name}${role ? ` · ${role}` : ''}: профиль, пароль, оформление админки`}>
          <Ico name="palette" size={16} /> Профиль
        </a>
      </div>
    </div>
  )
}
