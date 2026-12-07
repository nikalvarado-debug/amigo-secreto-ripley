import { Search, UserPlus, Gift, ChevronRight, Sparkles } from 'lucide-react';

function getInitials(name) {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export default function ParticipantList({
  participants,
  search,
  onSearchChange,
  onAddParticipant,
  onSelectParticipant,
  loading,
}) {
  const filtered = participants.filter((p) =>
    p.nombre.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <section className="mx-auto max-w-5xl px-4 py-7 sm:px-6 sm:py-9">
      {/* Barra de búsqueda + Botón principal */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C80E5D]/60" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar a alguien por su nombre..."
            className="w-full rounded-2xl border border-[#FFD1E4] bg-white py-3 pl-10 pr-4 text-sm text-[#2D1422] shadow-sm outline-none transition placeholder:text-[#9E6B84] focus:border-[#FF1F7A] focus:ring-4 focus:ring-[#FF1F7A]/15"
          />
        </div>

        <button
          type="button"
          onClick={onAddParticipant}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FF1F7A] px-5 py-3 text-sm font-bold text-white shadow-md shadow-pink-500/25 transition hover:bg-[#E0166A] active:scale-[0.98] cursor-pointer"
        >
          <UserPlus className="h-4 w-4" />
          <span>Agregar mi nombre</span>
        </button>
      </div>

      {/* Estado de carga */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-3xl border border-[#FFE0EE] bg-white p-5"
            >
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-2xl bg-pink-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-2/3 rounded bg-pink-100" />
                  <div className="h-3 w-1/3 rounded bg-pink-50" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : participants.length === 0 ? (
        /* Estado vacío inicial */
        <div className="rounded-3xl border-2 border-dashed border-[#FFB8D6] bg-white px-6 py-12 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF0F6] text-[#FF1F7A]">
            <Sparkles className="h-8 w-8" />
          </div>
          <h2 className="font-serif-ripley text-2xl font-bold text-[#2D1422]">
            ¡Sé la primera persona en sumarte!
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#7A4B63]">
            Ingresa tu nombre y agrega ideas de regalos que te fascinen (con fotos o links)
            para que tu amigo secreto sepa exactamente qué elegir.
          </p>
          <button
            type="button"
            onClick={onAddParticipant}
            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-[#FF1F7A] px-6 py-3 text-sm font-bold text-white shadow-md shadow-pink-500/25 transition hover:bg-[#E0166A] cursor-pointer"
          >
            <UserPlus className="h-4 w-4" />
            <span>Crear mi lista ahora</span>
          </button>
        </div>
      ) : filtered.length === 0 ? (
        /* Sin resultados en búsqueda */
        <div className="rounded-3xl border border-[#FFD6E7] bg-white px-6 py-10 text-center">
          <p className="text-sm font-semibold text-[#2D1422]">
            No encontramos a nadie llamado &ldquo;{search}&rdquo;.
          </p>
          <p className="mt-1 text-xs text-[#7A4B63]">
            ¿Quieres crear una lista nueva con ese nombre?
          </p>
          <button
            type="button"
            onClick={onAddParticipant}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#FFF0F6] px-4 py-2 text-xs font-bold text-[#D91468] transition hover:bg-[#FFE0EE] cursor-pointer"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Agregar a {search.trim()}</span>
          </button>
        </div>
      ) : (
        /* Grid de tarjetas de participantes */
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((person) => {
            const giftCount = person.regalos?.[0]?.count ?? 0;
            return (
              <button
                key={person.id}
                type="button"
                onClick={() => onSelectParticipant(person)}
                className="group flex flex-col justify-between rounded-3xl border border-[#FFD6E7] bg-white p-5 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#FF1F7A] hover:shadow-lg hover:shadow-pink-500/10 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF1F7A] to-[#FF6FA8] text-sm font-extrabold text-white shadow-sm">
                      {getInitials(person.nombre)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-bold text-[#2D1422] group-hover:text-[#D91468] transition">
                        {person.nombre}
                      </h3>
                      <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#FFF0F6] px-2.5 py-0.5 text-xs font-semibold text-[#C80E5D]">
                        <Gift className="h-3 w-3" />
                        <span>
                          {giftCount === 0
                            ? 'Sin ideas aún'
                            : giftCount === 1
                              ? '1 idea de regalo'
                              : `${giftCount} ideas de regalo`}
                        </span>
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-[#D91468]/40 transition group-hover:translate-x-0.5 group-hover:text-[#FF1F7A]" />
                </div>

                {person.notas ? (
                  <p className="mt-3.5 line-clamp-2 rounded-xl bg-[#FFF8FB] px-3 py-2 text-xs text-[#7A4B63]">
                    {person.notas}
                  </p>
                ) : (
                  <p className="mt-3.5 text-xs text-[#A87A90]">
                    Toca para ver o editar su lista de regalos
                  </p>
                )}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
