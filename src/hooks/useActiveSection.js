import { useEffect, useState } from 'react'

/** Menyorot item navigasi sesuai posisi scroll (scroll-spy sederhana). */
export function useActiveSection(ids) {
  const key = ids.join('|')
  const [active, setActive] = useState(ids[0] || '')

  useEffect(() => {
    const list = key.split('|').filter(Boolean)
    let frame = 0

    const compute = () => {
      frame = 0
      const offset = 150
      let current = list[0] || ''
      for (const id of list) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= offset) current = id
      }
      const doc = document.documentElement
      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 4) {
        current = list[list.length - 1] || current
      }
      setActive((prev) => (prev === current ? prev : current))
    }

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(compute)
    }

    compute()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [key])

  return active
}

export function useDocumentTitle(title) {
  useEffect(() => {
    if (title) document.title = title
  }, [title])
}
