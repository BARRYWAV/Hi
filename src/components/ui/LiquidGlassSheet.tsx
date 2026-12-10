'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FROSTED_GLASS_CONFIG,
  getOpticalGlassVars,
} from '@/components/ui/liquid-glass/presets';

interface LiquidGlassSheetProps {
  isOpen: boolean;
  onClose: () => void;
  layoutId?: string;
  maxWidth?: string;
  isCenter?: boolean;
  fullHeight?: boolean;
  children: React.ReactNode;
  className?: string;
  cornerRadius?: number;
  blurAmount?: number;
  refraction?: number;
  chromAberration?: number;
  edgeHighlight?: number;
  zIndex?: number;
}

/**
 * Capa 2: Liquid Glass Sheet (Calibrada con FROSTED_GLASS_CONFIG / SMOKED_GLASS_CONFIG).
 * Usa React Portal en document.body para evitar deformaciones por transforms o scrolls de ancestros.
 */
export default function LiquidGlassSheet({
  isOpen,
  onClose,
  layoutId,
  maxWidth = 'max-w-md',
  isCenter = true,
  fullHeight = false,
  children,
  className = '',
  cornerRadius = 28,
  blurAmount = FROSTED_GLASS_CONFIG.blurAmount ?? 0.45,
  refraction = FROSTED_GLASS_CONFIG.refraction ?? 0.65,
  chromAberration = FROSTED_GLASS_CONFIG.chromAberration ?? 0.03,
  edgeHighlight = FROSTED_GLASS_CONFIG.edgeHighlight ?? 0.08,
  zIndex = 50,
}: LiquidGlassSheetProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    document.body.setAttribute('data-sheet-open', 'true');
    window.dispatchEvent(new CustomEvent('app-modal-change', { detail: { isOpen: true } }));

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      const openModals = document.querySelectorAll('[data-liquid-glass="true"]');
      if (openModals.length <= 1) {
        document.body.removeAttribute('data-sheet-open');
        window.dispatchEvent(new CustomEvent('app-modal-change', { detail: { isOpen: false } }));
      }
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  const sheetConfig = {
    ...FROSTED_GLASS_CONFIG,
    cornerRadius,
    blurAmount,
    refraction,
    chromAberration,
    edgeHighlight,
  };

  const opticalVars = getOpticalGlassVars(sheetConfig);

  const content = (
    <AnimatePresence>
      {isOpen && (
        <div
          role="presentation"
          data-center={isCenter ? 'true' : 'false'}
          data-fullheight={fullHeight ? 'true' : 'false'}
          style={{ zIndex }}
          className={`liquid-glass-modal-wrapper fixed inset-0 flex justify-center p-3 sm:p-6 overflow-y-auto ${
            isCenter ? 'items-center' : 'items-end sm:items-center'
          }`}
        >
          {/* Scrim óptico: refracción ambiental sin negro opaco */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-[6px] cursor-pointer"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Isla flotante centrada con animación rápida y limpia */}
          <motion.div
            layoutId={layoutId}
            initial={{ opacity: 0, scale: 0.92, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            data-liquid-glass="true"
            data-config={JSON.stringify(sheetConfig)}
            style={opticalVars}
            className={`relative w-full ${maxWidth} liquid-glass-sheet bg-white/70 dark:bg-zinc-900/70 backdrop-blur-lg border border-white/20 shadow-xl z-10 flex flex-col overflow-hidden rounded-2xl max-h-[86dvh] my-auto ${className}`}
          >
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  if (!mounted) return null;
  return createPortal(content, document.body);
}
