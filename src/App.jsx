import { useState, useEffect, useCallback } from 'react';
import { Database, Heart, Sparkles, ChevronRight } from 'lucide-react';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import HeroHeader from './components/HeroHeader';
import ParticipantList from './components/ParticipantList';
import ParticipantModal from './components/ParticipantModal';
import WishlistView from './components/WishlistView';
import SorteoView from './components/SorteoView';
import GiftModal from './components/GiftModal';
import ConfirmModal from './components/ConfirmModal';
import ImageLightbox from './components/ImageLightbox';
import Toast from './components/Toast';

export default function App() {
  const [participants, setParticipants] = useState([]);
  const [loadingParticipants, setLoadingParticipants] = useState(true);
  const [search, setSearch] = useState('');

  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'wishlist' | 'sorteo'
  const [gifts, setGifts] = useState([]);
  const [loadingGifts, setLoadingGifts] = useState(false);

  // Modales
  const [participantModalOpen, setParticipantModalOpen] = useState(false);
  const [editingParticipant, setEditingParticipant] = useState(null);
  const [savingParticipant, setSavingParticipant] = useState(false);

  const [giftModalOpen, setGiftModalOpen] = useState(false);
  const [editingGift, setEditingGift] = useState(null);
  const [savingGift, setSavingGift] = useState(false);

  const [confirmState, setConfirmState] = useState(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  const [lightbox, setLightbox] = useState({ url: '', title: '' });
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3200);
  }, []);

  const fetchParticipants = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoadingParticipants(false);
      return [];
    }
    setLoadingParticipants(true);
    const { data, error } = await supabase
      .from('participantes')
      .select('id, nombre, notas, created_at, regalos(count)')
      .order('nombre', { ascending: true });

    if (error) {
      console.error(error);
      showToast('Error al cargar los participantes.', 'error');
      setLoadingParticipants(false);
      return [];
    }

    setParticipants(data || []);
    setLoadingParticipants(false);
    return data || [];
  }, [showToast]);

  const fetchGifts = useCallback(
    async (participantId) => {
      if (!isSupabaseConfigured || !participantId) return;
      setLoadingGifts(true);
      const { data, error } = await supabase
        .from('regalos')
        .select('*')
        .eq('participante_id', participantId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error(error);
        showToast('Error al cargar los regalos.', 'error');
      } else {
        setGifts(data || []);
      }
      setLoadingGifts(false);
    },
    [showToast]
  );

  // Cargar participantes al inicio y revisar si viene ?p=<id> en la URL
  useEffect(() => {
    let mounted = true;
    fetchParticipants().then((list) => {
      if (!mounted) return;
      const params = new URLSearchParams(window.location.search);
      const targetId = params.get('p');
      if (targetId && list.length > 0) {
        const found = list.find((item) => item.id === targetId);
        if (found) {
          setSelectedParticipant(found);
          setViewMode('wishlist');
          fetchGifts(found.id);
        }
      } else if (params.get('vista') === 'sorteo') {
        setViewMode('sorteo');
      }
    });
    return () => {
      mounted = false;
    };
  }, [fetchParticipants, fetchGifts]);

  const openParticipant = (person) => {
    setSelectedParticipant(person);
    setViewMode('wishlist');
    fetchGifts(person.id);
    const url = new URL(window.location.href);
    url.searchParams.set('p', person.id);
    url.searchParams.delete('vista');
    window.history.replaceState({}, '', url.toString());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openParticipantById = async (participantId) => {
    let target = participants.find((p) => p.id === participantId);
    if (!target) {
      const fresh = await fetchParticipants();
      target = fresh.find((p) => p.id === participantId);
    }
    if (target) {
      openParticipant(target);
    } else {
      showToast('No se encontró la lista de esa persona.', 'error');
    }
  };

  const openSorteo = () => {
    setSelectedParticipant(null);
    setViewMode('sorteo');
    const url = new URL(window.location.href);
    url.searchParams.delete('p');
    url.searchParams.set('vista', 'sorteo');
    window.history.replaceState({}, '', url.toString());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBackHome = () => {
    setSelectedParticipant(null);
    setViewMode('list');
    setGifts([]);
    const url = new URL(window.location.href);
    url.searchParams.delete('p');
    url.searchParams.delete('vista');
    window.history.replaceState({}, '', url.toString());
    fetchParticipants();
  };

  const handleShare = async (person = null) => {
    const url = new URL(window.location.href);
    if (person?.id) {
      url.searchParams.set('p', person.id);
    } else {
      url.searchParams.delete('p');
    }
    const shareUrl = url.toString();
    const shareText = person
      ? `Mira la lista de deseos de ${person.nombre} para el Amigo Secreto Ripley 🎁`
      : 'Entra y arma tu lista de regalos para el Amigo Secreto Ripley 🎁 (Presupuesto: $5.000 a $10.000)';

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Amigo Secreto Ripley',
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // Usuario canceló o falló, hacemos fallback a copiar
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('¡Enlace copiado! Listo para pegar en WhatsApp.');
    } catch {
      showToast('Copia el enlace desde la barra del navegador.', 'error');
    }
  };

  const handleSaveParticipant = async ({ nombre, notas }) => {
    setSavingParticipant(true);
    try {
      if (editingParticipant) {
        const { data, error } = await supabase
          .from('participantes')
          .update({ nombre, notas })
          .eq('id', editingParticipant.id)
          .select()
          .single();

        if (error) throw error;
        setSelectedParticipant((prev) =>
          prev?.id === data.id ? { ...prev, ...data } : prev
        );
        await fetchParticipants();
        setParticipantModalOpen(false);
        setEditingParticipant(null);
        showToast('Perfil actualizado.');
      } else {
        const { data, error } = await supabase
          .from('participantes')
          .insert([{ nombre, notas }])
          .select()
          .single();

        if (error) throw error;
        setParticipantModalOpen(false);
        setSearch('');
        await fetchParticipants();
        openParticipant({ ...data, regalos: [{ count: 0 }] });
        showToast(`¡Lista creada para ${data.nombre}!`);
      }
    } catch (err) {
      console.error(err);
      showToast('No se pudo guardar el perfil.', 'error');
    } finally {
      setSavingParticipant(false);
    }
  };

  const handleSaveGift = async (giftPayload) => {
    if (!selectedParticipant) return;
    setSavingGift(true);
    try {
      if (editingGift) {
        const { error } = await supabase
          .from('regalos')
          .update(giftPayload)
          .eq('id', editingGift.id);
        if (error) throw error;
        showToast('Regalo actualizado.');
      } else {
        const { error } = await supabase.from('regalos').insert([
          {
            ...giftPayload,
            participante_id: selectedParticipant.id,
          },
        ]);
        if (error) throw error;
        showToast('¡Idea de regalo agregada!');
      }
      setGiftModalOpen(false);
      setEditingGift(null);
      await fetchGifts(selectedParticipant.id);
    } catch (err) {
      console.error(err);
      showToast('No se pudo guardar el regalo.', 'error');
    } finally {
      setSavingGift(false);
    }
  };

  const requestDeleteParticipant = () => {
    if (!selectedParticipant) return;
    setConfirmState({
      title: `¿Eliminar a ${selectedParticipant.nombre}?`,
      message:
        'Se eliminará esta persona y todas sus ideas de regalo. Esta acción no se puede deshacer.',
      confirmLabel: 'Sí, eliminar',
      onConfirm: async () => {
        setConfirmLoading(true);
        try {
          const { error } = await supabase
            .from('participantes')
            .delete()
            .eq('id', selectedParticipant.id);
          if (error) throw error;
          setConfirmState(null);
          showToast('Participante eliminado.');
          goBackHome();
        } catch (err) {
          console.error(err);
          showToast('No se pudo eliminar el participante.', 'error');
        } finally {
          setConfirmLoading(false);
        }
      },
    });
  };

  const requestDeleteGift = (gift) => {
    setConfirmState({
      title: '¿Borrar esta idea de regalo?',
      message: `Se eliminará "${gift.titulo}" de la lista de ${selectedParticipant?.nombre}.`,
      confirmLabel: 'Borrar regalo',
      onConfirm: async () => {
        setConfirmLoading(true);
        try {
          const { error } = await supabase
            .from('regalos')
            .delete()
            .eq('id', gift.id);
          if (error) throw error;
          setConfirmState(null);
          showToast('Regalo eliminado.');
          await fetchGifts(selectedParticipant.id);
        } catch (err) {
          console.error(err);
          showToast('No se pudo eliminar el regalo.', 'error');
        } finally {
          setConfirmLoading(false);
        }
      },
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FFF5F9]">
      <HeroHeader
        onShare={() => handleShare(selectedParticipant)}
        onLogoClick={goBackHome}
        participantCount={participants.length}
      />

      <main className="flex-1">
        {!isSupabaseConfigured ? (
          <section className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
            <div className="rounded-3xl border border-[#FFD1E4] bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF0F6] text-[#FF1F7A]">
                <Database className="h-6 w-6" />
              </div>
              <h2 className="font-serif-ripley text-2xl font-bold text-[#2D1422]">
                Falta conectar tu proyecto de Supabase
              </h2>
              <p className="mt-2 text-sm text-[#7A4B63]">
                Abre el archivo <code className="rounded bg-[#FFF0F6] px-1.5 py-0.5 font-mono text-xs text-[#C80E5D]">.env</code> en la carpeta del proyecto y pega tu{' '}
                <strong>Project URL</strong> y tu <strong>Publishable key</strong>:
              </p>
              <pre className="mt-4 overflow-x-auto rounded-2xl bg-[#2D1422] p-4 text-xs text-pink-100">
{`VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_...`}
              </pre>
              <p className="mt-4 text-xs text-[#9E6B84]">
                Una vez guardados esos dos valores, recarga la página y ¡listo!
              </p>
            </div>
          </section>
        ) : viewMode === 'sorteo' ? (
          <SorteoView
            onBack={goBackHome}
            onOpenWishlistById={openParticipantById}
            participantCount={participants.length}
            showToast={showToast}
          />
        ) : viewMode === 'wishlist' && selectedParticipant ? (
          <WishlistView
            participant={selectedParticipant}
            gifts={gifts}
            loading={loadingGifts}
            onBack={goBackHome}
            onShareList={handleShare}
            onEditParticipant={() => {
              setEditingParticipant(selectedParticipant);
              setParticipantModalOpen(true);
            }}
            onDeleteParticipant={requestDeleteParticipant}
            onAddGift={() => {
              setEditingGift(null);
              setGiftModalOpen(true);
            }}
            onEditGift={(gift) => {
              setEditingGift(gift);
              setGiftModalOpen(true);
            }}
            onDeleteGift={requestDeleteGift}
            onPreviewImage={(url, title) => setLightbox({ url, title })}
          />
        ) : (
          <>
            {/* Banner destacado para ir al Sorteo */}
            <div className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
              <button
                type="button"
                onClick={openSorteo}
                className="group flex w-full items-center justify-between gap-4 rounded-3xl border-2 border-[#FFB8D6] bg-gradient-to-r from-[#FFF0F6] via-white to-[#FFF0F6] p-4 text-left shadow-sm transition hover:border-[#FF1F7A] hover:shadow-md cursor-pointer sm:px-6 sm:py-5"
              >
                <div className="flex items-center gap-3.5 sm:gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FF1F7A] text-white shadow-md shadow-pink-500/25">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#D91468]">
                      Sorteo Secreto
                    </p>
                    <h2 className="font-serif-ripley text-lg font-bold text-[#2D1422] sm:text-xl">
                      Descubrir a mi Amigo Secreto
                    </h2>
                    <p className="text-xs text-[#7A4B63] sm:text-sm">
                      Toca tu nombre y abre tu sobre privado (sin repetidos ni spoilers).
                    </p>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-2xl bg-[#FF1F7A] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition group-hover:bg-[#E0166A] sm:px-4 sm:py-2.5 sm:text-sm">
                  <span>Entrar</span>
                  <ChevronRight className="h-4 w-4" />
                </span>
              </button>
            </div>

            <ParticipantList
              participants={participants}
              search={search}
              onSearchChange={setSearch}
              onAddParticipant={() => {
                setEditingParticipant(null);
                setParticipantModalOpen(true);
              }}
              onSelectParticipant={openParticipant}
              loading={loadingParticipants}
            />
          </>
        )}
      </main>

      <footer className="border-t border-[#FFE0EE] bg-white/70 py-5 text-center text-xs text-[#9E6B84]">
        <p className="inline-flex items-center gap-1.5 font-medium">
          <span>Amigo Secreto Ripley</span>
          <Heart className="h-3.5 w-3.5 fill-[#FF1F7A] text-[#FF1F7A]" />
          <span>Me fascina</span>
        </p>
      </footer>

      {/* Modales */}
      <ParticipantModal
        isOpen={participantModalOpen}
        onClose={() => {
          setParticipantModalOpen(false);
          setEditingParticipant(null);
        }}
        onSave={handleSaveParticipant}
        existingParticipants={participants}
        onOpenExisting={openParticipant}
        initialData={editingParticipant}
        initialName={!editingParticipant ? search.trim() : ''}
        saving={savingParticipant}
      />

      <GiftModal
        isOpen={giftModalOpen}
        onClose={() => {
          setGiftModalOpen(false);
          setEditingGift(null);
        }}
        onSave={handleSaveGift}
        initialData={editingGift}
        saving={savingGift}
      />

      <ConfirmModal
        isOpen={Boolean(confirmState)}
        title={confirmState?.title}
        message={confirmState?.message}
        confirmLabel={confirmState?.confirmLabel}
        onCancel={() => !confirmLoading && setConfirmState(null)}
        onConfirm={() => confirmState?.onConfirm?.()}
        loading={confirmLoading}
      />

      <ImageLightbox
        imageUrl={lightbox.url}
        title={lightbox.title}
        onClose={() => setLightbox({ url: '', title: '' })}
      />

      <Toast toast={toast} />
    </div>
  );
}
