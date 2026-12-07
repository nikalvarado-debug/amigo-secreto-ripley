import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  Share2,
  Gift,
  ZoomIn,
  StickyNote,
} from 'lucide-react';
import { formatCLP } from '../lib/imageUtils';

export default function WishlistView({
  participant,
  gifts,
  loading,
  onBack,
  onShareList,
  onEditParticipant,
  onDeleteParticipant,
  onAddGift,
  onEditGift,
  onDeleteGift,
  onPreviewImage,
}) {
  return (
    <section className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Navegación superior */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-sm font-bold text-[#7A4B63] shadow-sm ring-1 ring-[#FFD6E7] transition hover:bg-[#FFF0F6] hover:text-[#D91468] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Volver a todas las listas</span>
        </button>

        <button
          type="button"
          onClick={() => onShareList(participant)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF0F6] px-3.5 py-2 text-xs font-bold text-[#D91468] transition hover:bg-[#FFE0EE] cursor-pointer sm:text-sm"
        >
          <Share2 className="h-4 w-4" />
          <span>Compartir esta lista</span>
        </button>
      </div>

      {/* Tarjeta de perfil del participante */}
      <div className="mb-6 rounded-3xl border border-[#FFD6E7] bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2">
              <span className="rounded-full bg-[#FFF0F6] px-3 py-1 text-xs font-bold text-[#D91468]">
                Lista de deseos
              </span>
              <span className="text-xs font-medium text-[#9E6B84]">
                {gifts.length === 0
                  ? '0 ideas'
                  : gifts.length === 1
                    ? '1 idea'
                    : `${gifts.length} ideas`}
              </span>
            </div>
            <h2 className="font-serif-ripley text-3xl font-bold text-[#2D1422]">
              {participant.nombre}
            </h2>
            {participant.notas && (
              <div className="mt-2 inline-flex items-start gap-2 rounded-2xl bg-[#FFF8FB] px-3.5 py-2.5 text-sm text-[#6E3F57] ring-1 ring-[#FFE4F0]">
                <StickyNote className="mt-0.5 h-4 w-4 shrink-0 text-[#FF1F7A]" />
                <p>{participant.notas}</p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onEditParticipant}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#FFD1E4] bg-white px-3.5 py-2 text-xs font-bold text-[#7A4B63] transition hover:border-[#FF1F7A] hover:text-[#D91468] cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Cambiar nombre / notas</span>
            </button>
            <button
              type="button"
              onClick={onDeleteParticipant}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/60 px-3.5 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-100 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Eliminar</span>
            </button>
          </div>
        </div>

        <div className="mt-5 border-t border-[#FFE8F2] pt-4">
          <button
            type="button"
            onClick={onAddGift}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#FF1F7A] px-5 py-3 text-sm font-bold text-white shadow-md shadow-pink-500/25 transition hover:bg-[#E0166A] active:scale-[0.99] cursor-pointer sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            <span>Agregar idea de regalo</span>
          </button>
        </div>
      </div>

      {/* Listado de regalos */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2].map((n) => (
            <div
              key={n}
              className="h-56 animate-pulse rounded-3xl border border-[#FFE0EE] bg-white p-4"
            >
              <div className="h-32 w-full rounded-2xl bg-pink-50" />
              <div className="mt-3 h-4 w-2/3 rounded bg-pink-100" />
              <div className="mt-2 h-3 w-1/2 rounded bg-pink-50" />
            </div>
          ))}
        </div>
      ) : gifts.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-[#FFB8D6] bg-white px-6 py-12 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF0F6] text-[#FF1F7A]">
            <Gift className="h-7 w-7" />
          </div>
          <h3 className="font-serif-ripley text-xl font-bold text-[#2D1422]">
            Aún no hay regalos en esta lista
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#7A4B63]">
            Agrega ideas entre <strong>$5.000 y $10.000</strong>. Puedes incluir una foto, un link
            de referencia y detalles como talla o color.
          </p>
          <button
            type="button"
            onClick={onAddGift}
            className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-[#FF1F7A] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-pink-500/25 transition hover:bg-[#E0166A] cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Agregar primer regalo</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {gifts.map((gift) => {
            const hasPrice = gift.precio !== null && gift.precio !== undefined;
            const outOfBudget =
              hasPrice && (gift.precio < 5000 || gift.precio > 10000);

            return (
              <article
                key={gift.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-[#FFD6E7] bg-white shadow-sm transition hover:shadow-md"
              >
                {/* Imagen del regalo (si tiene) */}
                {gift.imagen_url ? (
                  <button
                    type="button"
                    onClick={() => onPreviewImage(gift.imagen_url, gift.titulo)}
                    className="group relative h-48 w-full overflow-hidden bg-[#FFF8FB] cursor-pointer"
                  >
                    <img
                      src={gift.imagen_url}
                      alt={gift.titulo}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-xs">
                      <ZoomIn className="h-3 w-3" />
                      Ver foto
                    </span>
                  </button>
                ) : (
                  <div className="flex h-20 items-center justify-center bg-gradient-to-r from-[#FFF0F6] to-[#FFE4F0] text-[#FF1F7A]/40">
                    <Gift className="h-8 w-8" />
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold leading-snug text-[#2D1422]">
                        {gift.titulo}
                      </h3>
                      {hasPrice && (
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                            outOfBudget
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-[#FFF0F6] text-[#C80E5D]'
                          }`}
                          title={
                            outOfBudget
                              ? 'Precio referencial fuera del rango $5.000 – $10.000'
                              : 'Dentro del presupuesto'
                          }
                        >
                          {formatCLP(gift.precio)}
                        </span>
                      )}
                    </div>

                    {gift.descripcion && (
                      <p className="mt-2 whitespace-pre-line text-sm text-[#7A4B63]">
                        {gift.descripcion}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 space-y-3 pt-2">
                    {gift.link && (
                      <a
                        href={gift.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl bg-[#FFF0F6] px-4 py-2.5 text-xs font-bold text-[#D91468] transition hover:bg-[#FFE0EE]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Ver producto / enlace</span>
                      </a>
                    )}

                    <div className="flex items-center justify-end gap-1.5 border-t border-[#FFF0F6] pt-3">
                      <button
                        type="button"
                        onClick={() => onEditGift(gift)}
                        className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold text-[#7A4B63] transition hover:bg-[#FFF0F6] hover:text-[#D91468] cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Editar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteGift(gift)}
                        className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Borrar</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
