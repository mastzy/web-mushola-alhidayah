/**
 * Salin teks ke clipboard dengan fallback untuk browser/HTTP lama
 * (navigator.clipboard hanya tersedia di secure context).
 */
export async function copyText(text) {
  const value = String(text ?? '')
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value)
      return true
    }
  } catch {
    // Lanjut ke fallback di bawah.
  }

  try {
    const textarea = document.createElement('textarea')
    textarea.value = value
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.top = '-1000px'
    textarea.style.left = '-1000px'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.focus()
    textarea.select()
    textarea.setSelectionRange(0, value.length)
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok
  } catch {
    return false
  }
}

/** URL publik halaman ini (dipakai untuk QR Code otomatis). */
export function getPublicUrl() {
  if (typeof window === 'undefined') return ''
  const base = import.meta.env.BASE_URL || '/'
  try {
    return new URL(base, window.location.origin).href
  } catch {
    return window.location.origin + '/'
  }
}

/** Tautan berbagi WhatsApp (teks bebas). */
export function whatsappShareUrl(text) {
  return `https://wa.me/?text=${encodeURIComponent(String(text ?? ''))}`
}
