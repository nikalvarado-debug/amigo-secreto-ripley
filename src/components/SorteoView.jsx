import { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  Gift,
  Lock,
  MailOpen,
  Search,
  Sparkles,
  Eye,
  EyeOff,
  ShieldCheck,
  RefreshCw,
  Unlock,
  Trash2,
  KeyRound,
  Heart,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import ConfirmModal from './ConfirmModal';

const STORAGE_TOKEN_KEY = 'ripley_amigo_secreto_token_v1';

export default function SorteoView({
  onBack,
  onOpenWishlistById,
  participantCount,
  showToast,
}) {
  const [estado, setEstado] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Resultado propio guardado en este dispositivo
  const [miResultado, setMiResultado] = useState(null);
  const [mostrarNombre, setMostrarNombre] = useState(false);

  // Confirmación al tocar un nombre
  const [selectedToClaim, setSelectedToClaim] = useState(null);
  const [claiming, setClaiming] = useState(false);

  // Panel de organizadora
  const [showAdmin, setShowAdmin] = useState(false);
  const [adminPin, setAdminPin] = useState('');
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [adminBusy, setAdminBusy] = useState(false);
  const [adminConfirm, setAdminConfirm] = useState(null);

  const loadSorteo = useCallback(async () => {
    setLoading(true);
    try {
      const { data: statusData, error: statusError } = await supabase.rpc(
        'estado_sorteo'
      );
      if (statusError) throw statusError;
      setEstado(statusData);

      // Revisar si este dispositivo ya tiene un token guardado
      const savedToken = localStorage.getItem(STORAGE_TOKEN_KEY);
      if (savedToken && statusData?.activo) {
        const { data: myData, error: myError } = await supabase.rpc(
          'consultar_mi_sorteo',
          { p_token: savedToken }
        );
        if (!myError && myData && myData.revelado) {
          setMiResultado(myData);
        } else {
          // El sorteo se reinició o este participante fue desbloqueado
          localStorage.removeItem(STORAGE_TOKEN_KEY);
          setMiResultado(null);
        }
      } else if (!statusData?.activo) {
        localStorage.removeItem(STORAGE_TOKEN_KEY);
        setMiResultado(null);
      }
    } catch (err) {
      console.error(err);
      showToast(
        'Aún no se ha ejecutado el SQL del sorteo en Supabase.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadSorteo();
  }, [loadSorteo]);

  const handleConfirmClaim = async () => {
    if (!selectedToClaim) return;
    setClaiming(true);
    try {
      const { data, error } = await supabase.rpc('reclamar_amigo_secreto', {
        p_participante_id: selectedToClaim.participante_id,
      });
      if (error) throw error;

      localStorage.setItem(STORAGE_TOKEN_KEY, data.token);
      setMiResultado(data);
      setMostrarNombre(true);
      setSelectedToClaim(null);
      showToast('¡Listo! Ya descubriste a tu Amigo Secreto.');
      await loadSorteo();
    } catch (err) {
      console.error(err);
      showToast(
        err?.message || 'Ese sobre ya fue abierto por otra persona.',
        'error'
      );
      setSelectedToClaim(null);
      await loadSorteo();
    } finally {
      setClaiming(false);
    }
  };

  // Acciones de organizadora
  const handleCreateDraw = async () => {
    if (!adminPin.trim()) {
      showToast('Ingresa el PIN de organizadora.', 'error');
      return;
    }
    setAdminBusy(true);
    try {
      const { data, error } = await supabase.rpc('crear_sorteo', {
        pin_input: adminPin.trim(),
      });
      if (error) throw error;
      setAdminUnlocked(true);
      localStorage.removeItem(STORAGE_TOKEN_KEY);
      setMiResultado(null);
      setAdminConfirm(null);
      showToast(`¡Sorteo listo con ${data.total} participantes!`);
      await loadSorteo();
    } catch (err) {
      console.error(err);
      showToast(err?.message || 'PIN incorrecto o error al sortear.', 'error');
    } finally {
      setAdminBusy(false);
    }
  };

  const handleUnlockPerson = async (person) => {
    if (!adminPin.trim()) {
      showToast('Ingresa tu PIN de organizadora arriba.', 'error');
      return;
    }
    setAdminBusy(true);
    try {
      const { error } = await supabase.rpc('desbloquear_participante', {
        pin_input: adminPin.trim(),
        p_participante_id: person.participante_id,
      });
      if (error) throw error;
      setAdminUnlocked(true);
      showToast(`Sobre de ${person.nombre} desbloqueado.`);
      await loadSorteo();
    } catch (err) {
      console.error(err);
      showToast(err?.message || 'No se pudo desbloquear.', 'error');
    } finally {
      setAdminBusy(false);
    }
  };

  const handleResetDraw = async () => {
    if (!adminPin.trim()) {
      showToast('Ingresa el PIN de organizadora.', 'error');
      return;
    }
    setAdminBusy(true);
    try {
      const { error } = await supabase.rpc('reiniciar_sorteo', {
        pin_input: adminPin.trim(),
      });
      if (error) throw error;
      setAdminUnlocked(true);
      localStorage.removeItem(STORAGE_TOKEN_KEY);
      setMiResultado(null);
      setAdminConfirm(null);
      showToast('Sorteo reiniciado.');
      await loadSorteo();
    } catch (err) {
      console.error(err);
      showToast(err?.message || 'PIN incorrecto.', 'error');
    } finally {
      setAdminBusy(false);
    }
  };

  const participantsInDraw = estado?.participantes || [];
  const filteredDrawList = participantsInDraw.filter((p) =>
    p.nombre.toLowerCase().includes(search.trim().toLowerCase())
  );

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
          <span>Volver a las listas de deseos</span>
        </button>

        {estado?.activo && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F6] px-3.5 py-1.5 text-xs font-bold text-[#C80E5D] ring-1 ring-[#FFD6E7]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {estado.revelados} de {estado.total} sobres abiertos
            </span>
          </span>
        )}
      </div>

      {loading ? (
        <div className="rounded-3xl border border-[#FFD6E7] bg-white p-10 text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-pink-200 border-t-[#FF1F7A]" />
          <p className="mt-3 text-sm font-semibold text-[#7A4B63]">
            Cargando sorteo...
          </p>
        </div>
      ) : miResultado ? (
        /* VISTA BLOQUEADA AL DISPOSITIVO: YA DESCUBRIÓ SU AMIGO SECRETO */
        <div className="mx-auto max-w-xl">
          <div className="overflow-hidden rounded-3xl border-2 border-[#FF85B8] bg-white shadow-xl shadow-pink-500/15">
            <div className="bg-me-fascina px-6 py-7 text-center text-white">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-xs">
                <MailOpen className="h-7 w-7 text-white" />
              </div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-pink-100">
                Sobre privado de {miResultado.participante_nombre}
              </p>
              <h2 className="font-serif-ripley mt-1.5 text-3xl font-bold">
                Tu Amigo Secreto es...
              </h2>
            </div>

            <div className="p-6 text-center sm:p-8">
              {mostrarNombre ? (
                <div className="rounded-3xl border border-[#FFD1E4] bg-[#FFF5F9] px-5 py-6">
                  <p className="font-serif-ripley text-3xl font-bold text-[#D91468] sm:text-4xl">
                    {miResultado.asignado_nombre}
                  </p>
                  {miResultado.asignado_notas && (
                    <p className="mt-3 text-sm text-[#7A4B63]">
                      {miResultado.asignado_notas}
                    </p>
                  )}
                  <div className="mt-5 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => onOpenWishlistById(miResultado.asignado_id)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#FF1F7A] px-5 py-3 text-sm font-bold text-white shadow-md shadow-pink-500/25 transition hover:bg-[#E0166A] cursor-pointer sm:w-auto"
                    >
                      <Gift className="h-4 w-4" />
                      <span>Ver su lista de regalos</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setMostrarNombre(false)}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl border border-[#FFD1E4] bg-white px-4 py-3 text-xs font-bold text-[#7A4B63] transition hover:bg-[#FFF0F6] cursor-pointer sm:w-auto"
                    >
                      <EyeOff className="h-4 w-4" />
                      <span>Ocultar nombre</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-3xl border-2 border-dashed border-[#FFB8D6] bg-[#FFF8FB] px-5 py-8">
                  <p className="text-sm font-semibold text-[#7A4B63]">
                    El nombre está oculto para evitar miradas indiscretas 👀
                  </p>
                  <button
                    type="button"
                    onClick={() => setMostrarNombre(true)}
                    className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-[#FF1F7A] px-6 py-3 text-sm font-bold text-white shadow-md shadow-pink-500/25 transition hover:bg-[#E0166A] cursor-pointer"
                  >
                    <Eye className="h-4 w-4" />
                    <span>Mostrar mi Amigo Secreto</span>
                  </button>
                </div>
              )}

              <div className="mt-5 flex items-center justify-center gap-2 rounded-2xl bg-[#FFF0F6] px-4 py-2.5 text-xs font-semibold text-[#C80E5D]">
                <Heart className="h-3.5 w-3.5 fill-[#FF1F7A] text-[#FF1F7A]" />
                <span>Presupuesto: Mín. $5.000 — Máx. $10.000</span>
              </div>

              <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-[#9E6B84]">
                <Lock className="h-3.5 w-3.5 shrink-0" />
                <span>
                  Este dispositivo quedó vinculado a{' '}
                  <strong>{miResultado.participante_nombre}</strong>. No es
                  posible abrir el sobre de otras personas.
                </span>
              </p>
            </div>
          </div>
        </div>
      ) : !estado?.activo ? (
        /* SORTEO AÚN NO ACTIVADO */
        <div className="mx-auto max-w-xl rounded-3xl border-2 border-dashed border-[#FFB8D6] bg-white px-6 py-12 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF0F6] text-[#FF1F7A]">
            <Gift className="h-8 w-8" />
          </div>
          <h2 className="font-serif-ripley text-2xl font-bold text-[#2D1422]">
            El sorteo aún no ha comenzado
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#7A4B63]">
            Mientras se activa el sorteo, aprovecha de entrar a tu nombre y
            agregar tus ideas de regalo (o editar tu nombre si lo necesitas).
          </p>
          <p className="mt-3 text-xs font-bold text-[#C80E5D]">
            Actualmente hay {participantCount} participantes inscritos.
          </p>
        </div>
      ) : (
        /* LISTA DE NOMBRES PARA ELEGIR EL PROPIO SOBRE */
        <div>
          <div className="mb-6 rounded-3xl border border-[#FFD6E7] bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-serif-ripley text-2xl font-bold text-[#2D1422] sm:text-3xl">
                  Toca tu nombre para abrir tu sobre
                </h2>
                <p className="mt-1 text-sm text-[#7A4B63]">
                  ¡Ojo! Elige solo <strong>tu propio nombre</strong>. Una vez
                  abierto, quedará bloqueado para que nadie más pueda verlo ni
                  tú puedas cambiar a otra persona.
                </p>
              </div>
            </div>

            <div className="relative mt-4">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C80E5D]/60" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar tu nombre..."
                className="w-full rounded-2xl border border-[#FFD1E4] bg-[#FFFBFD] py-2.5 pl-10 pr-4 text-sm text-[#2D1422] outline-none transition focus:border-[#FF1F7A] focus:ring-4 focus:ring-[#FF1F7A]/15"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {filteredDrawList.map((person) => {
              const isLocked = person.revelado;
              return (
                <button
                  key={person.participante_id}
                  type="button"
                  disabled={isLocked}
                  onClick={() => setSelectedToClaim(person)}
                  className={`flex flex-col items-center justify-center gap-2 rounded-3xl border p-4 text-center transition ${
                    isLocked
                      ? 'cursor-not-allowed border-gray-200 bg-gray-50/90 text-gray-400'
                      : 'cursor-pointer border-[#FFD6E7] bg-white text-[#2D1422] shadow-sm hover:-translate-y-0.5 hover:border-[#FF1F7A] hover:bg-[#FFF8FB] hover:shadow-md'
                  }`}
                >
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
                      isLocked
                        ? 'bg-gray-200/70 text-gray-400'
                        : 'bg-[#FFF0F6] text-[#FF1F7A]'
                    }`}
                  >
                    {isLocked ? (
                      <Lock className="h-5 w-5" />
                    ) : (
                      <Gift className="h-5 w-5" />
                    )}
                  </div>
                  <span className="line-clamp-2 text-sm font-bold leading-tight">
                    {person.nombre}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      isLocked
                        ? 'bg-gray-200/70 text-gray-500'
                        : 'bg-[#FFF0F6] text-[#D91468]'
                    }`}
                  >
                    {isLocked ? 'Ya abierto' : 'Abrir sobre'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* SECCIÓN DISCRETA DE ORGANIZADORA */}
      <div className="mt-10 border-t border-[#FFE0EE] pt-6">
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setShowAdmin((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-[#9E6B84] transition hover:bg-white hover:text-[#D91468] cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>
              {showAdmin
                ? 'Ocultar panel de organizadora'
                : 'Soy organizadora (administrar sorteo)'}
            </span>
          </button>
        </div>

        {showAdmin && (
          <div className="mx-auto mt-4 max-w-2xl rounded-3xl border border-[#FFD1E4] bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2 text-[#2D1422]">
              <KeyRound className="h-5 w-5 text-[#FF1F7A]" />
              <h3 className="font-serif-ripley text-lg font-bold">
                Panel de organizadora (sin spoilers)
              </h3>
            </div>
            <p className="mt-1 text-xs text-[#7A4B63]">
              Aquí puedes activar el sorteo, ver quién falta por abrir su sobre
              o desbloquear a alguien si tocó mal. Nunca se muestra a quién le
              tocó a cada persona.
            </p>

            {/* PIN */}
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <input
                type="password"
                value={adminPin}
                onChange={(e) => setAdminPin(e.target.value)}
                placeholder="PIN de organizadora (por defecto: 2026)"
                className="flex-1 rounded-2xl border border-[#FFD1E4] bg-[#FFFBFD] px-4 py-2.5 text-sm text-[#2D1422] outline-none focus:border-[#FF1F7A] focus:ring-4 focus:ring-[#FF1F7A]/15"
              />

              {!estado?.activo ? (
                <button
                  type="button"
                  disabled={adminBusy}
                  onClick={handleCreateDraw}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#FF1F7A] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#E0166A] disabled:opacity-60 cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{adminBusy ? 'Sorteando...' : 'Activar sorteo ahora'}</span>
                </button>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={adminBusy}
                    onClick={() =>
                      setAdminConfirm({
                        title: '¿Volver a sortear todo?',
                        message:
                          'Se generarán nuevos emparejamientos al azar para todos y los sobres anteriores dejarán de servir.',
                        confirmLabel: 'Sí, volver a sortear',
                        onConfirm: handleCreateDraw,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-2xl bg-[#FF1F7A] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#E0166A] disabled:opacity-60 cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Re-sortear</span>
                  </button>
                  <button
                    type="button"
                    disabled={adminBusy}
                    onClick={() =>
                      setAdminConfirm({
                        title: '¿Borrar el sorteo actual?',
                        message:
                          'El sorteo quedará desactivado hasta que lo vuelvas a activar.',
                        confirmLabel: 'Borrar sorteo',
                        onConfirm: handleResetDraw,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-600 transition hover:bg-rose-100 disabled:opacity-60 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Reiniciar</span>
                  </button>
                </div>
              )}
            </div>

            {/* Control individual de sobres abiertos */}
            {estado?.activo && participantsInDraw.length > 0 && (
              <div className="mt-5 border-t border-[#FFE8F2] pt-4">
                <p className="mb-3 text-xs font-bold uppercase tracking-wide text-[#7A4B63]">
                  Estado de sobres ({estado.revelados}/{estado.total} abiertos)
                  {adminUnlocked ? ' · PIN validado' : ''}
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {participantsInDraw.map((person) => (
                    <div
                      key={person.participante_id}
                      className="flex items-center justify-between rounded-2xl border border-[#FFE4F0] bg-[#FFFBFD] px-3.5 py-2 text-xs"
                    >
                      <span className="font-semibold text-[#2D1422]">
                        {person.nombre}
                      </span>
                      {person.revelado ? (
                        <button
                          type="button"
                          disabled={adminBusy}
                          onClick={() => handleUnlockPerson(person)}
                          className="inline-flex items-center gap-1 rounded-xl bg-amber-100 px-2.5 py-1 font-bold text-amber-800 transition hover:bg-amber-200 cursor-pointer"
                          title="Permitir que esta persona vuelva a abrir su sobre"
                        >
                          <Unlock className="h-3 w-3" />
                          <span>Desbloquear</span>
                        </button>
                      ) : (
                        <span className="rounded-full bg-[#FFF0F6] px-2.5 py-0.5 font-semibold text-[#9E6B84]">
                          Pendiente
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal de confirmación al reclamar sobre */}
      <ConfirmModal
        isOpen={Boolean(selectedToClaim)}
        title={`¿Seguro que eres ${selectedToClaim?.nombre}?`}
        message="Al confirmar verás a tu Amigo Secreto. Tu sobre quedará bloqueado para que nadie más pueda verlo, y desde este dispositivo no podrás abrir el de otra persona."
        confirmLabel="Sí, abrir mi sobre"
        onCancel={() => !claiming && setSelectedToClaim(null)}
        onConfirm={handleConfirmClaim}
        loading={claiming}
      />

      {/* Modal de confirmación para acciones de organizadora */}
      <ConfirmModal
        isOpen={Boolean(adminConfirm)}
        title={adminConfirm?.title}
        message={adminConfirm?.message}
        confirmLabel={adminConfirm?.confirmLabel}
        onCancel={() => !adminBusy && setAdminConfirm(null)}
        onConfirm={() => adminConfirm?.onConfirm?.()}
        loading={adminBusy}
      />
    </section>
  );
}
