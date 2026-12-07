import { useState, useEffect } from 'react';
import { X, AlertCircle, ArrowRight } from 'lucide-react';

export default function ParticipantModal({
  isOpen,
  onClose,
  onSave,
  existingParticipants = [],
  onOpenExisting,
  initialData = null,
  initialName = '',
  saving = false,
}) {
  const [nombre, setNombre] = useState('');
  const [notas, setNotas] = useState('');
  const [error, setError] = useState('');

  const isEditing = Boolean(initialData);

  useEffect(() => {
    if (isOpen) {
      setNombre(initialData ? initialData.nombre : initialName);
      setNotas(initialData ? initialData.notas || '' : '');
      setError('');
    }
  }, [isOpen, initialData, initialName]);

  if (!isOpen) return null;

  const trimmedName = nombre.trim();
  const duplicate = !isEditing
    ? existingParticipants.find(
        (p) => p.nombre.trim().toLowerCase() === trimmedName.toLowerCase()
      )
    : existingParticipants.find(
        (p) =>
          p.id !== initialData.id &&
          p.nombre.trim().toLowerCase() === trimmedName.toLowerCase()
      );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!trimmedName) {
      setError('Por favor escribe tu nombre.');
      return;
    }
    setError('');
    await onSave({ nombre: trimmedName, notas: notas.trim() });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#FFE0EE] bg-[#FFF5F9] px-6 py-4">
          <h2 className="font-serif-ripley text-xl font-bold text-[#2D1422]">
            {isEditing ? 'Editar perfil' : 'Agregar mi nombre'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-[#7A4B63] transition hover:bg-pink-100 hover:text-[#D91468] cursor-pointer"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#7A4B63]">
              Nombre *
            </label>
            <input
              type="text"
              autoFocus
              maxLength={60}
              value={nombre}
              onChange={(e) => {
                setNombre(e.target.value);
                if (error) setError('');
              }}
              placeholder="Ej: Camila González"
              className="w-full rounded-2xl border border-[#FFD1E4] bg-[#FFFBFD] px-4 py-3 text-sm text-[#2D1422] outline-none transition focus:border-[#FF1F7A] focus:ring-4 focus:ring-[#FF1F7A]/15"
            />
          </div>

          {duplicate && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div className="space-y-2">
                  <p>
                    Ya existe una lista con el nombre{' '}
                    <strong>{duplicate.nombre}</strong>. ¿Quieres ir a editar esa lista?
                  </p>
                  {!isEditing && onOpenExisting && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenExisting(duplicate);
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-amber-600 px-3 py-1.5 font-bold text-white transition hover:bg-amber-700 cursor-pointer"
                    >
                      <span>Ir a la lista de {duplicate.nombre}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#7A4B63]">
              Notas generales (opcional)
            </label>
            <textarea
              rows={3}
              maxLength={250}
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              placeholder="Ej: Talla M, me encantan los colores pastel, el café y los chocolates sin maní."
              className="w-full resize-none rounded-2xl border border-[#FFD1E4] bg-[#FFFBFD] px-4 py-3 text-sm text-[#2D1422] outline-none transition focus:border-[#FF1F7A] focus:ring-4 focus:ring-[#FF1F7A]/15"
            />
          </div>

          {error && (
            <p className="text-xs font-semibold text-rose-600">{error}</p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-2xl px-4 py-2.5 text-sm font-semibold text-[#7A4B63] transition hover:bg-pink-50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-2xl bg-[#FF1F7A] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-pink-500/25 transition hover:bg-[#E0166A] disabled:opacity-60 cursor-pointer"
            >
              {saving
                ? 'Guardando...'
                : isEditing
                  ? 'Guardar cambios'
                  : 'Crear mi lista'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
