/** Judul bagian dengan kicker, judul display, dan deskripsi opsional. */
export default function SectionHeading({ kicker, title, description, light = false, className = '' }) {
  return (
    <div className={`max-w-3xl ${className}`}>
      {kicker ? (
        <span
          className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.18em] ${
            light
              ? 'border-white/15 bg-white/10 text-gold-300'
              : 'border-brand-200/70 bg-brand-50 text-brand-700'
          }`}
        >
          <span className="h-1.5 w-1.5 rotate-45 rounded-[1px] bg-gold-400" />
          {kicker}
        </span>
      ) : null}
      <h2
        className={`mt-4 font-display text-[2rem] font-bold leading-[1.12] sm:text-4xl lg:text-[2.9rem] ${
          light ? 'text-white' : 'text-brand-950'
        }`}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={`mt-4 text-[15px] leading-relaxed sm:text-base ${
            light ? 'text-brand-100/80' : 'text-slate-600'
          }`}
        >
          {description}
        </p>
      ) : null}
    </div>
  )
}
