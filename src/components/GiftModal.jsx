import { useState, useEffect, useRef } from 'react';
import {
  X,
  Upload,
  Link as LinkIcon,
  Image as ImageIcon,
  Trash2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import {
  compressImage,
  isValidHttpUrl,
  normalizeUrl,
} from '../lib/imageUtils';
import { supabase, STORAGE_BUCKET } from '../lib/supabase';

export default function GiftModal({
  isOpen,
  onClose,
  onSave,
  initialData = null,
  saving = false,
}) {
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [precio, setPrecio] = useState('');
  const [link, setLink] = useState('');
  const [imageMode, setImageMode] = useState('upload'); // 'upload' | 'url'
  const [imagenUrl, setImagenUrl] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const isEditing = Boolean(initialData);

  useEffect(() => {
    if (isOpen) {
      setTitulo(initialData ? initialData.titulo : '');
      setDescripcion(initialData ? initialData.descripcion || '' : '');
      setPrecio(
        initialData && initialData.precio !== null && initialData.precio !== undefined
          ? String(initialData.precio)
          : ''
      );
      setLink(initialData ? initialData.link || '' : '');
      setImagenUrl(initialData ? initialData.imagen_url || '' : '');
      setImageMode('upload');
      setError('');
      setUploadingImage(false);
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const numericPrice = precio.trim() ? Number(precio.replace(/\D/g, '')) : null;
  const priceWarning =
    numericPrice !== null && (numericPrice < 5000 || numericPrice > 10000);

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Por favor selecciona un archivo de imagen (JPG, PNG o WebP).');
      return;
    }

    setError('');
    setUploadingImage(true);

    try {
      const compressedBlob = await compressImage(file, 1200, 0.82);
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;

      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(fileName, compressedBlob, {
          contentType: 'image/jpeg',
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: publicData } = supabase.storage
        .from(STORAGE_BUCKET)
        .getPublicUrl(fileName);

      setImagenUrl(publicData.publicUrl);
    } catch (err) {
      console.error(err);
      setError(
        'No se pudo subir la foto. Revisa tu conexión o intenta pegar el link de la imagen.'
      );
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanTitle = titulo.trim();
    if (!cleanTitle) {
      setError('Escribe el nombre del regalo.');
      return;
    }

    if (link.trim() && !isValidHttpUrl(link)) {
      setError('El enlace del producto no parece ser una URL válida.');
      return;
    }

    if (imagenUrl.trim() && !isValidHttpUrl(imagenUrl)) {
      setError('El enlace de la imagen no parece ser una URL válida.');
      return;
    }

    setError('');
    await onSave({
      titulo: cleanTitle,
      descripcion: descripcion.trim(),
      precio: numericPrice,
      link: normalizeUrl(link),
      imagen_url: normalizeUrl(imagenUrl),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#FFE0EE] bg-[#FFF5F9] px-6 py-4">
          <h2 className="font-serif-ripley text-xl font-bold text-[#2D1422]">
            {isEditing ? 'Editar regalo' : 'Agregar idea de regalo'}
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

        <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto p-6">
          {/* Nombre del regalo */}
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#7A4B63]">
              ¿Qué te gustaría recibir? *
            </label>
            <input
              type="text"
              autoFocus
              maxLength={100}
              value={titulo}
              onChange={(e) => {
                setTitulo(e.target.value);
                if (error) setError('');
              }}
              placeholder="Ej: Taza térmica rosada, vela aromática, calcetines..."
              className="w-full rounded-2xl border border-[#FFD1E4] bg-[#FFFBFD] px-4 py-3 text-sm text-[#2D1422] outline-none transition focus:border-[#FF1F7A] focus:ring-4 focus:ring-[#FF1F7A]/15"
            />
          </div>

          {/* Detalles */}
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#7A4B63]">
              Detalles (talla, color, tienda, comentarios)
            </label>
            <textarea
              rows={2}
              maxLength={300}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Ej: Aroma vainilla o frutos rojos, color rosado o beige."
              className="w-full resize-none rounded-2xl border border-[#FFD1E4] bg-[#FFFBFD] px-4 py-2.5 text-sm text-[#2D1422] outline-none transition focus:border-[#FF1F7A] focus:ring-4 focus:ring-[#FF1F7A]/15"
            />
          </div>

          {/* Precio + Link */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#7A4B63]">
                Precio aprox. (opcional)
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#9E6B84]">
                  $
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={precio}
                  onChange={(e) =>
                    setPrecio(e.target.value.replace(/[^\d]/g, '').slice(0, 7))
                  }
                  placeholder="7990"
                  className="w-full rounded-2xl border border-[#FFD1E4] bg-[#FFFBFD] py-2.5 pl-8 pr-3 text-sm text-[#2D1422] outline-none transition focus:border-[#FF1F7A] focus:ring-4 focus:ring-[#FF1F7A]/15"
                />
              </div>
              {priceWarning && (
                <p className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-amber-700">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>Recuerda: el rango sugerido es $5.000 – $10.000.</span>
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-[#7A4B63]">
                Link de referencia (opcional)
              </label>
              <div className="relative">
                <LinkIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9E6B84]" />
                <input
                  type="text"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  placeholder="https://simple.ripley.cl/..."
                  className="w-full rounded-2xl border border-[#FFD1E4] bg-[#FFFBFD] py-2.5 pl-9 pr-3 text-sm text-[#2D1422] outline-none transition focus:border-[#FF1F7A] focus:ring-4 focus:ring-[#FF1F7A]/15"
                />
              </div>
            </div>
          </div>

          {/* Sección de Imagen (Subir foto o Pegar URL) */}
          <div className="rounded-2xl border border-[#FFE0EE] bg-[#FFF8FB] p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wide text-[#7A4B63]">
                Imagen (opcional)
              </span>
              <div className="inline-flex rounded-xl bg-white p-0.5 ring-1 ring-[#FFD6E7]">
                <button
                  type="button"
                  onClick={() => setImageMode('upload')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                    imageMode === 'upload'
                      ? 'bg-[#FF1F7A] text-white'
                      : 'text-[#7A4B63] hover:text-[#D91468]'
                  }`}
                >
                  Subir foto
                </button>
                <button
                  type="button"
                  onClick={() => setImageMode('url')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                    imageMode === 'url'
                      ? 'bg-[#FF1F7A] text-white'
                      : 'text-[#7A4B63] hover:text-[#D91468]'
                  }`}
                >
                  Pegar link
                </button>
              </div>
            </div>

            {imageMode === 'upload' ? (
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingImage}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#FFB8D6] bg-white px-4 py-4 text-sm font-semibold text-[#C80E5D] transition hover:border-[#FF1F7A] hover:bg-[#FFF0F6] disabled:opacity-60 cursor-pointer"
                >
                  {uploadingImage ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Comprimiendo y subiendo foto...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" />
                      <span>
                        {imagenUrl
                          ? 'Cambiar foto desde tu dispositivo'
                          : 'Elegir foto desde celular o PC'}
                      </span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="relative">
                <ImageIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9E6B84]" />
                <input
                  type="text"
                  value={imagenUrl}
                  onChange={(e) => setImagenUrl(e.target.value)}
                  placeholder="https://ejemplo.com/foto-regalo.jpg"
                  className="w-full rounded-2xl border border-[#FFD1E4] bg-white py-2.5 pl-9 pr-3 text-sm text-[#2D1422] outline-none transition focus:border-[#FF1F7A] focus:ring-4 focus:ring-[#FF1F7A]/15"
                />
              </div>
            )}

            {/* Vista previa de imagen */}
            {imagenUrl && (
              <div className="relative mt-3 overflow-hidden rounded-2xl border border-[#FFD6E7] bg-white p-2">
                <img
                  src={normalizeUrl(imagenUrl)}
                  alt="Vista previa"
                  className="mx-auto max-h-40 rounded-xl object-contain"
                />
                <button
                  type="button"
                  onClick={() => setImagenUrl('')}
                  className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white shadow transition hover:bg-rose-700 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Quitar</span>
                </button>
              </div>
            )}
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
              disabled={saving || uploadingImage}
              className="rounded-2xl bg-[#FF1F7A] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-pink-500/25 transition hover:bg-[#E0166A] disabled:opacity-60 cursor-pointer"
            >
              {saving
                ? 'Guardando...'
                : isEditing
                  ? 'Guardar cambios'
                  : 'Agregar regalo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
