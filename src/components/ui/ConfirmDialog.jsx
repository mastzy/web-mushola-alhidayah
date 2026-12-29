import { LoaderCircle, Trash2 } from 'lucide-react'
import { btnCls } from '../../lib/styles'
import Modal from './Modal'

/** Dialog konfirmasi (mis. sebelum menghapus data). */
export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Konfirmasi',
  description,
  confirmLabel = 'Ya, Lanjutkan',
  cancelLabel = 'Batal',
  loading = false,
  tone = 'danger',
  icon: Icon = Trash2,
}) {
  const danger = tone === 'danger'

  return (
    <Modal open={open} onClose={loading ? () => {} : onClose} title={title} size="sm">
      <div className="flex items-start gap-4">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
            danger ? 'bg-rose-50 text-rose-600' : 'bg-brand-50 text-brand-700'
          }`}
        >
          <Icon className="h-5 w-5" />
        </span>
        <p className="pt-0.5 text-sm leading-relaxed text-slate-600">{description}</p>
      </div>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          data-autofocus
          className={btnCls('outline', 'md')}
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className={btnCls(danger ? 'danger' : 'primary', 'md')}
        >
          {loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
          {loading ? 'Memproses...' : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
