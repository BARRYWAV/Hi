'use client';

import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Menu } from 'glisse';
import { useApp } from '@/context/AppContext';
import { HobbyProject } from '@/types';
import {
  ArrowLeft,
  MoreHorizontal,
  Plus,
  Play,
  Circle,
  CheckCircle2,
  Camera,
  Palette,
  Music,
  Code2,
  BookOpen,
  Compass,
  Dumbbell,
  Layers,
  Trash2,
  Upload,
  X,
  Image as ImageIcon,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import NewHobbyModal from './NewHobbyModal';
import LiquidGlassSheet from '@/components/ui/LiquidGlassSheet';

function getProjectIcon(hobby: HobbyProject) {
  const text = `${hobby.category || ''} ${hobby.title}`.toLowerCase();
  if (text.includes('acuarela') || text.includes('pint') || text.includes('dibuj') || text.includes('arte')) {
    return Palette;
  }
  if (text.includes('músic') || text.includes('music') || text.includes('guitarr') || text.includes('piano') || text.includes('audio')) {
    return Music;
  }
  if (text.includes('código') || text.includes('codigo') || text.includes('app') || text.includes('program') || text.includes('dev')) {
    return Code2;
  }
  if (text.includes('leer') || text.includes('libro') || text.includes('idiom') || text.includes('estud')) {
    return BookOpen;
  }
  if (text.includes('foto') || text.includes('cámara') || text.includes('video')) {
    return Camera;
  }
  if (text.includes('ejerc') || text.includes('gym') || text.includes('corr') || text.includes('deport')) {
    return Dumbbell;
  }
  if (text.includes('viaj') || text.includes('explor')) {
    return Compass;
  }
  return Layers;
}

function formatDedicatedTime(minutes: number) {
  const safe = Math.max(0, Math.floor(minutes || 0));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return `${h}h ${m}m`;
}

export default function HobbiesManagerView() {
  const {
    setLifestyleSubView,
    hobbies,
    toggleHobbyMilestone,
    addHobbyMilestone,
    addHobbyPhoto,
    deleteHobbyPhoto,
    deleteHobbyProject,
    openPracticeTimer,
    triggerHaptic,
  } = useApp();

  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [showManageDelete, setShowManageDelete] = useState(false);

  // Estado inline para "+ Agregar hito" en una tarjeta específica
  const [addingMilestoneForId, setAddingMilestoneForId] = useState<string | null>(null);
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');

  // Estado para La Vitrina (Bottom Sheet de fotos de avance)
  const [vitrinaHobbyId, setVitrinaHobbyId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const vitrinaHobby = hobbies.find((h) => h.id === vitrinaHobbyId) || null;

  const handleMilestoneCheck = (hobbyId: string, milestoneId: string, willCompleteAll: boolean) => {
    triggerHaptic(25);
    toggleHobbyMilestone(hobbyId, milestoneId);
    if (willCompleteAll) {
      confetti({
        particleCount: 36,
        spread: 65,
        origin: { y: 0.6 },
        colors: ['#d62725', '#f67f00', '#fcbf48', '#ebe2b7'],
      });
    }
  };

  const handleSubmitNewMilestone = (hobbyId: string) => {
    if (!newMilestoneTitle.trim()) {
      setAddingMilestoneForId(null);
      return;
    }
    addHobbyMilestone(hobbyId, newMilestoneTitle);
    setNewMilestoneTitle('');
    setAddingMilestoneForId(null);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !vitrinaHobbyId) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        addHobbyPhoto(vitrinaHobbyId, reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 pb-28 max-w-md mx-auto">
      {/* ========================================================= */}
      {/* 1. HEADER (Minimalista y Nativo)                           */}
      {/* ========================================================= */}
      <header className="relative flex items-center justify-between pt-1 pb-1">
        <button
          type="button"
          onClick={() => {
            triggerHaptic(18);
            setLifestyleSubView('hub');
          }}
          aria-label="Volver"
          className="w-10 h-10 -ml-2 flex items-center justify-center text-[var(--mk-ink)] opacity-80 hover:opacity-100 active:scale-90 transition-all"
        >
          <ArrowLeft className="w-5 h-5" strokeWidth={2} />
        </button>

        <h1 className="text-[17px] font-semibold tracking-tight text-[var(--mk-ink)] text-center">
          Proyectos y Pasiones
        </h1>

        <Menu
          aria-label="Opciones de proyectos"
          align="end"
          icon={<MoreHorizontal className="w-5 h-5" strokeWidth={2} />}
          items={[
            {
              label: showManageDelete ? 'Terminar de administrar' : 'Administrar proyectos',
              icon: <Trash2 className="w-4 h-4" />,
              onSelect: () => {
                triggerHaptic(15);
                setShowManageDelete((prev) => !prev);
              },
            },
            {
              label: 'Nuevo proyecto',
              icon: <Plus className="w-4 h-4" />,
              onSelect: () => {
                triggerHaptic(20);
                setIsNewModalOpen(true);
              },
            },
          ]}
        />
      </header>

      {/* ========================================================= */}
      {/* 2. BOTÓN ORGÁNICO "+ Nuevo Proyecto"                       */}
      {/* ========================================================= */}
      <motion.button
        id="btn-new-hobby-massive"
        layoutId="shared-new-hobby-modal"
        type="button"
        onClick={() => {
          triggerHaptic(25);
          setIsNewModalOpen(true);
        }}
        className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#d62725] to-[#f67f00] text-white font-semibold text-[15px] tracking-tight shadow-[0_10px_24px_rgba(214,39,37,0.28),inset_0_1px_1px_rgba(255,255,255,0.35)] flex items-center justify-center gap-2 active:scale-[0.98] transition-transform cursor-pointer"
      >
        <Plus className="w-4.5 h-4.5 stroke-[2.6]" />
        <span>Nuevo Proyecto</span>
      </motion.button>

      {/* ========================================================= */}
      {/* 3. SCROLL VERTICAL DE TARJETAS MASIVAS                     */}
      {/* ========================================================= */}
      <div className="space-y-5">
        {hobbies.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] p-10 text-center space-y-3 shadow-[0_12px_32px_rgba(0,0,0,0.05),0_2px_6px_rgba(0,0,0,0.02)] dark:shadow-[0_14px_36px_rgba(0,0,0,0.45)]">
            <div className="w-12 h-12 rounded-full bg-[#F2F2F7] dark:bg-white/[0.06] flex items-center justify-center mx-auto text-gray-500">
              <Layers className="w-5 h-5" strokeWidth={1.8} />
            </div>
            <p className="text-[15px] font-semibold text-[var(--mk-ink)]">
              Sin proyectos activos
            </p>
            <p className="text-[13px] text-gray-500 leading-relaxed max-w-[260px] mx-auto">
              Crea tu primer proyecto para dedicarle tiempo sin prisas y registrar tus hitos.
            </p>
          </div>
        ) : (
          hobbies.map((hobby) => {
            const IconComponent = getProjectIcon(hobby);
            const totalMilestones = hobby.milestones.length;
            const completedCount = hobby.milestones.filter((m) => m.completed).length;
            const photoCount = hobby.photos?.length || 0;
            const isAddingHere = addingMilestoneForId === hobby.id;

            return (
              <article
                key={hobby.id}
                className="relative rounded-3xl bg-white dark:bg-[#1C1C1E] p-6 shadow-[0_12px_34px_rgba(0,0,0,0.06),0_2px_6px_rgba(0,0,0,0.02)] dark:shadow-[0_16px_38px_rgba(0,0,0,0.5)] border border-black/[0.03] dark:border-white/[0.06] flex flex-col gap-6"
              >
                {/* NIVEL SUPERIOR (Identidad) */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-[#F2F2F7] dark:bg-white/[0.07] flex items-center justify-center text-[var(--mk-ink)] shrink-0">
                      <IconComponent className="w-4.5 h-4.5" strokeWidth={1.9} />
                    </div>
                    <h2 className="text-[18px] font-bold tracking-tight text-[var(--mk-ink)] truncate">
                      {hobby.title}
                    </h2>
                  </div>

                  {showManageDelete && (
                    <button
                      type="button"
                      onClick={() => deleteHobbyProject(hobby.id)}
                      aria-label={`Eliminar ${hobby.title}`}
                      className="w-8 h-8 rounded-full bg-red-500/10 text-[#d62725] flex items-center justify-center shrink-0 active:scale-90 transition-transform"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={2} />
                    </button>
                  )}
                </div>

                {/* NIVEL MEDIO (El Motor Zen: Botón Play Liquid Glass + Tiempo dedicado) */}
                <div className="flex flex-col items-center justify-center py-2 gap-3">
                  <motion.button
                    layoutId={`shared-practice-timer-${hobby.id}`}
                    type="button"
                    onClick={() => openPracticeTimer(hobby)}
                    aria-label={`Iniciar sesión de ${hobby.title}`}
                    className="relative w-20 h-20 rounded-full bg-gradient-to-br from-[#d62725] to-[#f67f00] text-white flex items-center justify-center shadow-[0_14px_28px_rgba(214,39,37,0.32),0_4px_10px_rgba(246,127,0,0.22),inset_0_2px_4px_rgba(255,255,255,0.45),inset_0_-3px_6px_rgba(0,0,0,0.18)] active:scale-95 transition-transform cursor-pointer"
                  >
                    {/* Reflejo especular Liquid Glass */}
                    <span
                      aria-hidden="true"
                      className="absolute inset-[3px] rounded-full bg-gradient-to-b from-white/35 via-transparent to-transparent pointer-events-none"
                    />
                    <Play className="w-7 h-7 fill-white text-white translate-x-[1.5px] relative z-10" strokeWidth={1.8} />
                  </motion.button>

                  <p className="text-[12px] font-medium text-gray-500 tracking-tight">
                    Tiempo dedicado: {formatDedicatedTime(hobby.practiceMinutesToday)}
                  </p>
                </div>

                {/* NIVEL INFERIOR (Muro de Hitos + Botón Cámara en esquina inferior derecha) */}
                <div className="relative pt-1">
                  <div className="space-y-2.5 pr-10">
                    {hobby.milestones.map((m) => {
                      const isNextToCompleteAll =
                        !m.completed && completedCount + 1 === totalMilestones;

                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => handleMilestoneCheck(hobby.id, m.id, isNextToCompleteAll)}
                          className="w-full flex items-center gap-3 text-left py-1 group active:scale-[0.99] transition-transform"
                        >
                          {m.completed ? (
                            <CheckCircle2
                              className="w-[18px] h-[18px] text-[#f67f00] shrink-0"
                              strokeWidth={2}
                            />
                          ) : (
                            <Circle
                              className="w-[18px] h-[18px] text-gray-300 dark:text-zinc-600 group-hover:text-gray-400 shrink-0 transition-colors"
                              strokeWidth={1.8}
                            />
                          )}
                          <span
                            className={`text-[14px] leading-snug transition-colors ${
                              m.completed
                                ? 'line-through text-gray-400 dark:text-zinc-500'
                                : 'text-[var(--mk-ink)] font-medium'
                            }`}
                          >
                            {m.title}
                          </span>
                        </button>
                      );
                    })}

                    {/* Input inline al pulsar "+ Agregar hito" */}
                    {isAddingHere ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleSubmitNewMilestone(hobby.id);
                        }}
                        className="flex items-center gap-2 pt-1"
                      >
                        <input
                          type="text"
                          autoFocus
                          value={newMilestoneTitle}
                          onChange={(e) => setNewMilestoneTitle(e.target.value)}
                          onBlur={() => {
                            if (!newMilestoneTitle.trim()) {
                              setAddingMilestoneForId(null);
                            }
                          }}
                          placeholder="Nuevo hito..."
                          className="flex-1 px-3.5 py-2 rounded-full bg-[#F2F2F7] dark:bg-white/[0.07] text-[13px] text-[var(--mk-ink)] placeholder-gray-400 focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="px-3.5 py-2 rounded-full text-[12px] font-semibold text-[#d62725] dark:text-[#f67f00] active:scale-95 transition-transform"
                        >
                          Listo
                        </button>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          triggerHaptic(15);
                          setAddingMilestoneForId(hobby.id);
                          setNewMilestoneTitle('');
                        }}
                        className="pt-1 text-[13px] font-medium text-[#d62725]/85 dark:text-[#f67f00]/90 hover:text-[#d62725] dark:hover:text-[#f67f00] active:scale-95 transition-all"
                      >
                        + Agregar hito
                      </button>
                    )}
                  </div>

                  {/* LA VITRINA: Ícono sutil de Cámara en la esquina inferior derecha */}
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(18);
                      setVitrinaHobbyId(hobby.id);
                    }}
                    aria-label={`Abrir galería de ${hobby.title}`}
                    className="absolute right-0 bottom-0 w-9 h-9 rounded-full bg-[#F2F2F7] dark:bg-white/[0.07] text-gray-500 hover:text-[var(--mk-ink)] flex items-center justify-center active:scale-90 transition-all"
                  >
                    <Camera className="w-4 h-4" strokeWidth={1.9} />
                    {photoCount > 0 && (
                      <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#d62725] text-white text-[10px] font-semibold flex items-center justify-center">
                        {photoCount}
                      </span>
                    )}
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Modal de creación "+ Nuevo Proyecto" */}
      <NewHobbyModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
      />

      {/* ========================================================= */}
      {/* 4. LA VITRINA (Bottom Sheet para ver/subir fotos)          */}
      {/* ========================================================= */}
      <LiquidGlassSheet
        isOpen={Boolean(vitrinaHobby)}
        onClose={() => setVitrinaHobbyId(null)}
        isCenter={false}
        maxWidth="max-w-md"
        className="p-6 space-y-5"
      >
        {vitrinaHobby && (
          <>
            {/* Tirador superior estilo iOS */}
            <div className="w-10 h-1 rounded-full bg-black/15 dark:bg-white/20 mx-auto -mt-2" />

            <div className="flex items-center justify-between">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                  La Vitrina
                </p>
                <h3 className="text-[17px] font-semibold text-[var(--mk-ink)] truncate">
                  {vitrinaHobby.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setVitrinaHobbyId(null)}
                aria-label="Cerrar galería"
                className="w-8 h-8 rounded-full bg-black/[0.05] dark:bg-white/[0.08] flex items-center justify-center text-gray-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoUpload}
            />

            {(!vitrinaHobby.photos || vitrinaHobby.photos.length === 0) ? (
              <div className="rounded-2xl bg-[#F2F2F7] dark:bg-white/[0.05] p-8 text-center space-y-2.5">
                <div className="w-11 h-11 rounded-full bg-white dark:bg-white/[0.08] flex items-center justify-center mx-auto text-gray-500 shadow-sm">
                  <ImageIcon className="w-5 h-5" strokeWidth={1.8} />
                </div>
                <p className="text-[14px] font-semibold text-[var(--mk-ink)]">
                  Tu vitrina está lista
                </p>
                <p className="text-[12px] text-gray-500">
                  Guarda fotos de tus avances para ver cuánto has crecido en este proyecto.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 max-h-[45vh] overflow-y-auto pr-0.5">
                {vitrinaHobby.photos.map((src, idx) => (
                  <div
                    key={`${vitrinaHobby.id}-photo-${idx}`}
                    className="relative aspect-square rounded-2xl overflow-hidden bg-[#F2F2F7] dark:bg-white/[0.05] group"
                  >
                    <img
                      src={src}
                      alt={`Avance ${idx + 1} de ${vitrinaHobby.title}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => deleteHobbyPhoto(vitrinaHobby.id, idx)}
                      aria-label="Eliminar foto"
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/55 backdrop-blur-md text-white flex items-center justify-center active:scale-90 transition-transform"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                triggerHaptic(20);
                fileInputRef.current?.click();
              }}
              className="w-full py-3.5 rounded-full bg-gradient-to-r from-[#d62725] to-[#f67f00] text-white font-semibold text-[14px] shadow-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
            >
              <Upload className="w-4 h-4" strokeWidth={2.2} />
              <span>Subir foto de avance</span>
            </button>
          </>
        )}
      </LiquidGlassSheet>
    </div>
  );
}
