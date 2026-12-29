import { FlaskConical, Info } from 'lucide-react'
import { isFirebaseConfigured } from '../../firebase'

/** Strip tipis di bagian paling atas halaman publik saat aplikasi berjalan tanpa Firebase. */
export function DemoRibbon() {
  if (isFirebaseConfigured) return null
  return (
    <div className="relative z-50 border-b border-gold-200/80 bg-gold-100 px-4 py-2 text-center text-[11.5px] font-medium leading-snug text-brand-950 sm:text-xs">
      <span className="mr-1.5 inline-flex items-center gap-1 rounded-full bg-gold-400 px-2 py-0.5 align-middle text-[10px] font-extrabold uppercase tracking-wider">
        <FlaskConical className="h-3 w-3" />
        Mode Demo
      </span>
      <span className="hidden sm:inline">
        Data contoh tersimpan di browser ini. Salin{' '}
        <code className="rounded bg-white/70 px-1 py-0.5 font-mono text-[11px]">.env.example</code>{' '}
        menjadi <code className="rounded bg-white/70 px-1 py-0.5 font-mono text-[11px]">.env</code>{' '}
        dan isi kredensial Firebase untuk mode produksi.
      </span>
      <span className="sm:hidden">
        Data contoh di browser ini. Isi <code className="font-mono">.env</code> untuk menghubungkan
        Firebase.
      </span>
    </div>
  )
}

/** Pemberitahuan mode demo di dalam Panel Admin. */
export function DemoNotice() {
  if (isFirebaseConfigured) return null
  return (
    <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-gold-200 bg-gold-50 p-4 text-brand-950 sm:flex-row sm:items-start">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gold-400/80 text-brand-950">
        <Info className="h-4 w-4" />
      </span>
      <div>
        <p className="text-sm font-bold">Mode Demo aktif — Firebase belum terhubung</p>
        <p className="mt-0.5 text-[13px] leading-relaxed text-brand-900/80">
          Semua perubahan tersimpan di localStorage browser ini dan langsung tampil real-time di
          halaman publik. Untuk produksi, isi kredensial di file{' '}
          <code className="rounded bg-white/80 px-1 py-0.5 font-mono text-xs">.env</code> lalu
          jalankan ulang aplikasi.
        </p>
      </div>
    </div>
  )
}
