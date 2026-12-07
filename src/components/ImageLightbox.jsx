import { X } from 'lucide-react';

export default function ImageLightbox({ imageUrl, title, onClose }) {
  if (!imageUrl) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 rounded-full bg-white/15 p-2.5 text-white transition hover:bg-white/30 cursor-pointer"
        aria-label="Cerrar imagen"
      >
        <X className="h-6 w-6" />
      </button>
      <div
        className="max-h-[88vh] max-w-3xl overflow-hidden rounded-3xl bg-white p-2 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={imageUrl}
          alt={title || 'Imagen de regalo'}
          className="max-h-[80vh] w-auto rounded-2xl object-contain"
        />
        {title && (
          <p className="px-3 py-2 text-center text-sm font-semibold text-[#2D1422]">
            {title}
          </p>
        )}
      </div>
    </div>
  );
}
