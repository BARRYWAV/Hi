'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '@/context/AppContext';
import { X, Plus, Trash2, Calendar, Target, Sparkles, ListPlus } from 'lucide-react';
import confetti from 'canvas-confetti';
import LiquidGlassSheet from '@/components/ui/LiquidGlassSheet';

interface NewHobbyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIES = [
  'Arte & Pintura',
  'Música & Audio',
  'Programación',
  'Lectura & Idiomas',
  'Fotografía',
  'Deporte',
  'Otro',
] as const;

const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
] as const;

const YEARS_LIST = Array.from({ length: 12 }, (_, i) => String(2024 + i));
const WHEEL_ITEM_H = 34;

/** Columna giratoria estilo tambor de iPhone / Calendario iOS */
function IOSWheelColumn({
  items,
  selectedIndex,
  onSelect,
  className = '',
}: {
  items: readonly string[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInternalScroll = useRef(false);
  const scrollTimeout = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || isInternalScroll.current) return;
    const targetTop = selectedIndex * WHEEL_ITEM_H;
    if (Math.abs(el.scrollTop - targetTop) > 2) {
      el.scrollTop = targetTop;
    }
  }, [selectedIndex]);

  const handleScroll = () => {
    const el = containerRef.current;
    if (!el) return;
    isInternalScroll.current = true;
    const rawIdx = Math.round(el.scrollTop / WHEEL_ITEM_H);
    const clamped = Math.max(0, Math.min(items.length - 1, rawIdx));
    if (clamped !== selectedIndex) {
      onSelect(clamped);
    }
    if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
    scrollTimeout.current = setTimeout(() => {
      isInternalScroll.current = false;
    }, 120);
  };

  const scrollToIndex = (idx: number) => {
    const el = containerRef.current;
    if (!el) return;
    el.scrollTo({ top: idx * WHEEL_ITEM_H, behavior: 'smooth' });
    onSelect(idx);
  };

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      style={{ height: WHEEL_ITEM_H * 5, perspective: '500px' }}
      className={`overflow-y-scroll snap-y snap-mandatory no-scrollbar select-none relative z-10 ${className}`}
    >
      <div style={{ height: WHEEL_ITEM_H * 2 }} aria-hidden="true" />
      {items.map((item, idx) => {
        const diff = idx - selectedIndex;
        const absDiff = Math.abs(diff);
        const isSelected = diff === 0;
        const rotateX = Math.max(-48, Math.min(48, diff * -22));
        const scale = isSelected ? 1.08 : absDiff === 1 ? 0.92 : 0.8;

        return (
          <div
            key={item}
            role="option"
            aria-selected={isSelected}
            onClick={() => scrollToIndex(idx)}
            style={{
              height: WHEEL_ITEM_H,
              transform: `rotateX(${rotateX}deg) scale(${scale})`,
            }}
            className={`snap-center flex items-center justify-center cursor-pointer transition-all duration-150 ${
              isSelected
                ? 'text-[15px] font-extrabold text-[var(--mk-ink)] opacity-100'
                : absDiff === 1
                ? 'text-[13px] font-semibold text-[var(--mk-muted)] opacity-70'
                : 'text-[12px] font-medium text-[var(--mk-muted)] opacity-35'
            }`}
          >
            {item}
          </div>
        );
      })}
      <div style={{ height: WHEEL_ITEM_H * 2 }} aria-hidden="true" />
    </div>
  );
}

export default function NewHobbyModal({ isOpen, onClose }: NewHobbyModalProps) {
  const { addHobbyProject, triggerHaptic } = useApp();

  const defaultTarget = useMemo(() => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), []);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [formDay, setFormDay] = useState<number>(defaultTarget.getDate());
  const [formMonthIdx, setFormMonthIdx] = useState<number>(defaultTarget.getMonth());
  const [formYear, setFormYear] = useState<number>(defaultTarget.getFullYear());
  const [showDateWheel, setShowDateWheel] = useState(false);

  const [milestones, setMilestones] = useState<string[]>([
    'Definir objetivo y materiales',
    'Completar primera práctica',
  ]);
  const [newMilestoneText, setNewMilestoneText] = useState('');

  const daysInFormMonth = useMemo(() => {
    const count = new Date(formYear, formMonthIdx + 1, 0).getDate();
    return Array.from({ length: count }, (_, i) => String(i + 1));
  }, [formYear, formMonthIdx]);

  const wheelDayIdx = Math.max(0, Math.min(daysInFormMonth.length - 1, formDay - 1));
  const wheelYearIdx = Math.max(0, YEARS_LIST.indexOf(String(formYear)));

  const updateWheelDate = (newDayIdx: number, newMonthIdx: number, newYearIdx: number) => {
    triggerHaptic(8);
    const nextYear = parseInt(YEARS_LIST[newYearIdx] || '2026', 10);
    const maxDays = new Date(nextYear, newMonthIdx + 1, 0).getDate();
    const clampedDay = Math.min(newDayIdx + 1, maxDays);
    setFormYear(nextYear);
    setFormMonthIdx(newMonthIdx);
    setFormDay(clampedDay);
  };

  const handleAddMilestone = () => {
    if (!newMilestoneText.trim()) return;
    triggerHaptic(20);
    setMilestones((prev) => [...prev, newMilestoneText.trim()]);
    setNewMilestoneText('');
  };

  const handleRemoveMilestone = (index: number) => {
    triggerHaptic(20);
    setMilestones((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    triggerHaptic([30, 50, 70]);
    const m = String(formMonthIdx + 1).padStart(2, '0');
    const d = String(formDay).padStart(2, '0');
    const deadline = `${formYear}-${m}-${d}`;

    addHobbyProject({
      title: title.trim(),
      deadline,
      milestones: milestones.filter((item) => item.trim().length > 0),
      category,
    });

    confetti({
      particleCount: 35,
      spread: 60,
      origin: { y: 0.6 },
      colors: ['#d62725', '#f67f00', '#fcbf48', '#ebe2b7'],
    });

    setTitle('');
    setShowDateWheel(false);
    setMilestones([
      'Definir objetivo y materiales',
      'Completar primera práctica',
    ]);
    onClose();
  };

  return (
    <LiquidGlassSheet
      isOpen={isOpen}
      onClose={onClose}
      layoutId="shared-new-hobby-modal"
      isCenter={false}
      maxWidth="max-w-md"
      className="p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto"
    >
      {/* Tirador superior iOS */}
      <div className="w-10 h-1 rounded-full bg-black/15 dark:bg-white/20 mx-auto -mt-1" />

      {/* Header */}
      <div className="flex items-center justify-between pb-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#d62725] to-[#f67f00] text-white flex items-center justify-center shadow-sm">
            <Sparkles className="w-4.5 h-4.5" strokeWidth={2.2} />
          </div>
          <div>
            <h3 className="text-[16px] font-semibold text-[var(--mk-ink)] leading-tight">
              Nuevo Proyecto
            </h3>
            <p className="text-[11px] text-gray-500">
              Define tu pasión, fecha y primeros hitos
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            triggerHaptic(18);
            onClose();
          }}
          aria-label="Cerrar"
          className="w-8 h-8 rounded-full bg-black/[0.05] dark:bg-white/[0.08] flex items-center justify-center text-gray-500 hover:text-[var(--mk-ink)] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Título */}
        <div className="space-y-1.5">
          <label className="mk-caption flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-[#d62725]" />
            Título del Proyecto
          </label>
          <input
            type="text"
            required
            placeholder="Ej. Aprender Acuarela, Guitarra Acústica..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mk-field !rounded-2xl text-sm"
          />
        </div>

        {/* Categoría en chips orgánicos */}
        <div className="space-y-1.5">
          <span className="mk-caption block">Categoría</span>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    triggerHaptic(12);
                    setCategory(cat);
                  }}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all active:scale-95 ${
                    active
                      ? 'bg-[var(--accent-warm)] text-[color:var(--on-accent)] shadow-sm'
                      : 'bg-black/[0.05] dark:bg-white/[0.08] text-gray-500 hover:text-[var(--mk-ink)]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selector de Fecha con Rueda Giratoria iOS (igual que Calendario) */}
        <div className="space-y-1.5">
          <span className="mk-caption flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#f67f00]" />
            Fecha objetivo (opcional)
          </span>
          <div
            role="button"
            tabIndex={0}
            onClick={() => {
              triggerHaptic(15);
              setShowDateWheel((cur) => !cur);
            }}
            className="flex items-center gap-1.5 cursor-pointer"
          >
            <span
              className={`mk-field !rounded-[10px] !w-[48px] shrink-0 text-center font-bold !px-1 !py-2 text-xs transition-all ${
                showDateWheel ? '!border-[var(--accent-warm)] !text-[color:var(--accent-warm)]' : ''
              }`}
            >
              {formDay}
            </span>
            <span
              className={`mk-field !rounded-[10px] flex-1 min-w-[90px] text-xs font-bold !py-2 !px-2 text-center truncate transition-all ${
                showDateWheel ? '!border-[var(--accent-warm)] !text-[color:var(--accent-warm)]' : ''
              }`}
            >
              {MONTH_NAMES[formMonthIdx]}
            </span>
            <span
              className={`mk-field !rounded-[10px] !w-[64px] shrink-0 text-center font-bold !px-1 !py-2 text-xs transition-all ${
                showDateWheel ? '!border-[var(--accent-warm)] !text-[color:var(--accent-warm)]' : ''
              }`}
            >
              {formYear}
            </span>
          </div>

          <AnimatePresence mode="wait">
            {showDateWheel && (
              <motion.div
                key="hobby-wheel-date"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div
                  className="relative rounded-2xl bg-black/[0.04] dark:bg-white/[0.04] border border-[var(--mk-field-border)] px-3 py-1 mt-1"
                  style={{
                    maskImage:
                      'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 20%, black 40%, black 60%, rgba(0,0,0,0.45) 80%, transparent 100%)',
                    WebkitMaskImage:
                      'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.45) 20%, black 40%, black 60%, rgba(0,0,0,0.45) 80%, transparent 100%)',
                  }}
                >
                  <div
                    aria-hidden="true"
                    style={{ height: WHEEL_ITEM_H }}
                    className="pointer-events-none absolute inset-x-2.5 top-1/2 -translate-y-1/2 rounded-[10px] bg-black/[0.08] dark:bg-white/[0.12] border border-[var(--mk-field-border)] shadow-inner z-0"
                  />
                  <div className="grid grid-cols-11 items-center relative z-10">
                    <IOSWheelColumn
                      className="col-span-3"
                      items={daysInFormMonth}
                      selectedIndex={wheelDayIdx}
                      onSelect={(dIdx) => updateWheelDate(dIdx, formMonthIdx, wheelYearIdx)}
                    />
                    <IOSWheelColumn
                      className="col-span-5"
                      items={MONTH_NAMES}
                      selectedIndex={formMonthIdx}
                      onSelect={(mIdx) => updateWheelDate(wheelDayIdx, mIdx, wheelYearIdx)}
                    />
                    <IOSWheelColumn
                      className="col-span-3"
                      items={YEARS_LIST}
                      selectedIndex={wheelYearIdx}
                      onSelect={(yIdx) => updateWheelDate(wheelDayIdx, formMonthIdx, yIdx)}
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Hitos iniciales */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="mk-caption flex items-center gap-1.5">
              <ListPlus className="w-3.5 h-3.5 text-[#fcbf48]" />
              Primeros hitos
            </label>
            <span className="text-[11px] text-gray-500 font-medium">
              {milestones.length} paso{milestones.length !== 1 ? 's' : ''}
            </span>
          </div>

          <div className="space-y-1.5 max-h-36 overflow-y-auto pr-0.5">
            {milestones.map((milestone, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-black/[0.04] dark:bg-white/[0.05] text-xs text-[var(--mk-ink)]"
              >
                <span className="w-5 h-5 rounded-full bg-[#d62725]/12 text-[#d62725] dark:text-[#fcbf48] font-semibold text-[10px] flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span className="flex-1 truncate font-medium">{milestone}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveMilestone(idx)}
                  className="p-1 text-gray-400 hover:text-[#d62725] rounded-full transition-colors"
                  title="Eliminar hito"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Ej. Comprar pinceles..."
              value={newMilestoneText}
              onChange={(e) => setNewMilestoneText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddMilestone();
                }
              }}
              className="mk-field !rounded-full flex-1 text-xs !py-2 !px-3.5"
            />
            <button
              type="button"
              onClick={handleAddMilestone}
              className="px-4 py-2 rounded-full bg-black/[0.06] dark:bg-white/[0.1] text-[var(--mk-ink)] font-semibold text-xs flex items-center gap-1 shrink-0 active:scale-95 transition-transform"
            >
              <Plus className="w-3.5 h-3.5" /> Agregar
            </button>
          </div>
        </div>

        {/* Submit */}
        <div className="pt-2 flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 rounded-full bg-black/[0.05] dark:bg-white/[0.08] text-xs font-semibold text-gray-500 hover:text-[var(--mk-ink)] transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="flex-[2] py-3 rounded-full bg-gradient-to-r from-[#d62725] to-[#f67f00] text-white font-semibold text-xs shadow-sm transition-all active:scale-95 flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Crear Proyecto</span>
          </button>
        </div>
      </form>
    </LiquidGlassSheet>
  );
}
