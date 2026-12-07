import { Share2, Gift, Sparkles } from 'lucide-react';

function StarSparkle({ className = '' }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M16 1L17.6 12.2L26.5 5.5L19.8 14.4L31 16L19.8 17.6L26.5 26.5L17.6 19.8L16 31L14.4 19.8L5.5 26.5L12.2 17.6L1 16L12.2 14.4L5.5 5.5L14.4 12.2L16 1Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function HeroHeader({ onShare, onLogoClick, participantCount }) {
  return (
    <header className="relative overflow-hidden bg-me-fascina text-white shadow-lg shadow-pink-500/20">
      {/* Franja superior festiva estilo tarjeta navideña */}
      <div className="h-2.5 w-full ripley-stripes" />

      <div className="relative mx-auto max-w-5xl px-4 pb-8 pt-6 sm:px-6 sm:pb-10 sm:pt-8">
        {/* Estrellitas navideñas */}
        <StarSparkle className="animate-twinkle pointer-events-none absolute left-6 top-8 h-6 w-6 text-white/80 sm:left-12 sm:h-8 sm:w-8" />
        <StarSparkle
          className="animate-twinkle pointer-events-none absolute left-16 top-16 h-3.5 w-3.5 text-pink-100/80 sm:left-24"
          style={{ animationDelay: '0.8s' }}
        />
        <StarSparkle
          className="animate-twinkle pointer-events-none absolute right-8 top-6 h-5 w-5 text-white/80 sm:right-20 sm:h-7 sm:w-7"
          style={{ animationDelay: '1.3s' }}
        />

        {/* Barra superior */}
        <div className="mb-5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onLogoClick}
            className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold tracking-wider uppercase text-white backdrop-blur-sm transition hover:bg-white/25 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Navidad Ripley</span>
          </button>

          <button
            type="button"
            onClick={onShare}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#D91468] shadow-sm transition hover:bg-pink-50 active:scale-95 cursor-pointer sm:text-sm"
          >
            <Share2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span>Compartir</span>
          </button>
        </div>

        {/* Contenido principal del Hero */}
        <div className="flex flex-col items-center gap-6 text-center md:flex-row md:justify-between md:text-left">
          <div className="max-w-xl space-y-3">
            <p className="text-xs font-bold tracking-[0.28em] uppercase text-pink-100 sm:text-sm">
              R I P L E Y
            </p>

            <h1 className="font-serif-ripley text-4xl font-bold leading-tight tracking-tight text-white drop-shadow-sm sm:text-5xl">
              Amigo Secreto{' '}
              <span className="italic font-semibold text-pink-100">Ripley</span>
            </h1>

            <p className="text-base text-white/95 sm:text-lg">
              Elegir mi regalo no me gusta,{' '}
              <strong className="font-extrabold underline decoration-pink-200/80 decoration-2 underline-offset-4">
                me fascina
              </strong>
            </p>

            {/* Banner visible de Presupuesto */}
            <div className="pt-2">
              <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/30 bg-white/18 px-4 py-2.5 text-sm font-semibold text-white shadow-sm backdrop-blur-md md:justify-start">
                <Gift className="h-4 w-4 shrink-0 text-pink-100" />
                <span>Presupuesto:</span>
                <span className="rounded-full bg-white px-2.5 py-0.5 font-extrabold text-[#D91468]">
                  Mín. $5.000 — Máx. $10.000
                </span>
              </div>
            </div>

            {typeof participantCount === 'number' && participantCount > 0 && (
              <p className="pt-1 text-xs font-medium text-pink-100/90">
                {participantCount === 1
                  ? '1 persona ya armó su lista de deseos'
                  : `${participantCount} personas ya armaron su lista de deseos`}
              </p>
            )}
          </div>

          {/* Osito Ripley */}
          <div className="relative shrink-0">
            <div className="animate-float-slow relative flex h-36 w-36 items-center justify-center rounded-full border-4 border-white/90 bg-white p-2 shadow-xl shadow-pink-900/25 sm:h-44 sm:w-44">
              <img
                src="/osito-ripley.jpg"
                alt="Osito navideño Ripley con lazo rosado"
                className="h-full w-full rounded-full object-contain"
              />
            </div>
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#C80E5D] px-3 py-1 text-[11px] font-extrabold tracking-wide text-white shadow-md ring-2 ring-white">
              ME FASCINA ✨
            </span>
          </div>
        </div>
      </div>

      {/* Franja inferior decorativa */}
      <div className="h-1.5 w-full ripley-stripes opacity-90" />
    </header>
  );
}
