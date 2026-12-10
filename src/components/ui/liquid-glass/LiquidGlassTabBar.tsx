'use client';

import React from 'react';
import { TabBar, Button } from 'glisse';

export interface LiquidGlassTabItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

interface LiquidGlassTabBarProps {
  items: LiquidGlassTabItem[];
  activeId: string;
  onChange: (id: string, index: number) => void;
  onOrbClick?: () => void;
  orbLabel?: string;
  orbIcon?: React.ReactNode;
  hidden?: boolean;
}

const DOCK_INLINE_CSS = `
  .glisse-dock-tabbar.lg-tab-bar[data-icons] {
    --lg-tab-width: 64px;
    --lg-tab-height: 48px;
    --lg-tab-inset: 4px;
    --lg-lens-grow-x: 18px;
    --lg-lens-grow-y: 12px;
    --lg-tab-bend: 0.26;
    --lg-tab-dispersion: 1.4;
    --lg-tab-selected: var(--accent-warm);
    height: 56px !important;
    min-height: 56px !important;
    max-height: 56px !important;
    padding: 4px !important;
    box-sizing: border-box !important;
    border-radius: 9999px !important;
    background: transparent !important;
    border: none !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
  }

  /* Píldora en reposo: más transparente pero con blur */
  .glisse-dock-tabbar > .lg-tab-bar-glass {
    background-color: var(--lg-glass) !important;
    -webkit-backdrop-filter: blur(22px) saturate(180%) !important;
            backdrop-filter: blur(22px) saturate(180%) !important;
    box-shadow:
      var(--lg-shadow),
      inset 0 0 0 1px var(--lg-glass-border),
      inset 0 1px 0 rgba(255, 255, 255, 0.24) !important;
    transition:
      background-color 0.22s ease,
      backdrop-filter 0.22s ease,
      -webkit-backdrop-filter 0.22s ease !important;
  }

  /* Al tocar/arrastrar para cambiar de ventana: la barra se pone más transparente */
  .glisse-dock-tabbar:is([data-lifted], [data-lensing]) > .lg-tab-bar-glass {
    background-color: var(--lg-glass-lifted) !important;
    -webkit-backdrop-filter: blur(14px) saturate(190%) !important;
            backdrop-filter: blur(14px) saturate(190%) !important;
  }

  /* Burbuja (lente) como antes: sutil, sin borde ni relleno luminoso excesivo */
  .glisse-dock-tabbar .lg-tab-lens::before {
    background: var(--lg-selection) !important;
  }

  .glisse-dock-tabbar[data-lifted] .lg-tab-lens.lg-glass {
    background-color: var(--lg-lens) !important;
  }

  .glisse-dock-tabbar[data-refracting][data-light] .lg-tab-lens.lg-glass {
    background-image: var(--lg-rim, none) !important;
  }

  .glisse-dock-tabbar.lg-tab-bar[data-icons] :is(.lg-tab, .lg-tab-copy) {
    flex-direction: row !important;
    justify-content: center !important;
    align-items: center !important;
    gap: 0 !important;
  }

  .glisse-dock-tabbar .lg-tab-label {
    display: none !important;
  }

  .glisse-dock-tabbar .lg-tab-icon {
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    line-height: 1;
  }

  /* El ícono en sí NO crece por su cuenta (escala 1 fija fuera de la lupa y en reposo) */
  .glisse-dock-tabbar .lg-tab-icon > svg {
    width: 22px;
    height: 22px;
    transform: none !important;
    transition: none !important;
  }

  /* Efecto lupa sutil: SOLO la capa vista a través del interior de la burbuja levantada (.lg-tab-lensed)
     se ve ligeramente magnificada (1.10x) junto con la refracción óptica de la burbuja */
  .glisse-dock-tabbar .lg-tab-lensed .lg-tab-icon > svg {
    transform: scale(1.10) !important;
    transform-origin: center center;
  }

  /* Botón (+) del mismo tamaño exacto que el menú (56x56) */
  .glisse-dock-fab.lg-button,
  .glisse-dock-fab.lg-button[data-icon="only"] {
    width: 56px !important;
    height: 56px !important;
    min-width: 56px !important;
    min-height: 56px !important;
    max-width: 56px !important;
    max-height: 56px !important;
    box-sizing: border-box !important;
    border-radius: 9999px !important;
    padding: 0 !important;
    background-color: var(--lg-glass) !important;
    -webkit-backdrop-filter: blur(22px) saturate(180%) !important;
            backdrop-filter: blur(22px) saturate(180%) !important;
    box-shadow:
      var(--lg-shadow),
      inset 0 0 0 1px var(--lg-glass-border),
      inset 0 1px 0 rgba(255, 255, 255, 0.24) !important;
    border: none !important;
    transition:
      transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1),
      background-color 0.22s ease,
      backdrop-filter 0.22s ease,
      -webkit-backdrop-filter 0.22s ease !important;
  }

  .glisse-dock-fab.lg-button > svg {
    width: 26px !important;
    height: 26px !important;
    transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .glisse-dock-fab.lg-button:is(:active, [data-pressed]) {
    background-color: var(--lg-glass-lifted) !important;
    -webkit-backdrop-filter: blur(14px) saturate(190%) !important;
            backdrop-filter: blur(14px) saturate(190%) !important;
    transform: scale(1.05) !important;
  }

  .glisse-dock-fab.lg-button:is(:active, [data-pressed]) > svg {
    transform: scale(1.10);
  }
`;

export default function LiquidGlassTabBar({
  items,
  activeId,
  onChange,
  onOrbClick,
  orbLabel = 'Captura rápida',
  orbIcon,
  hidden = false,
}: LiquidGlassTabBarProps) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: DOCK_INLINE_CSS }} />
      <div
        id="mobile-dock-container"
        className={`lg:hidden fixed bottom-[calc(1.75rem+env(safe-area-inset-bottom))] inset-x-3 z-40 max-w-md mx-auto pointer-events-none transition-opacity duration-300 ease-out ${
          hidden
            ? 'dock-hidden translate-y-32 opacity-0 pointer-events-none'
            : 'opacity-100'
        }`}
        style={{
          position: 'fixed',
          left: '12px',
          right: '12px',
          bottom: 'calc(1.75rem + env(safe-area-inset-bottom, 0px))',
          zIndex: 40,
        }}
      >
        <div
          className="flex items-center justify-center gap-2.5 pointer-events-auto"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
          }}
        >
          <TabBar
            aria-label="Navegación principal"
            className="glisse-dock-tabbar"
            value={activeId}
            onValueChange={(val) => {
              const idx = items.findIndex((item) => item.id === val);
              onChange(val, Math.max(0, idx));
            }}
            items={items.map((item) => ({
              value: item.id,
              label: item.label,
              icon: item.icon,
            }))}
          />

          <Button
            id="fab-quick-capture"
            aria-label={orbLabel}
            title={orbLabel}
            className="glisse-dock-fab shrink-0"
            tint="var(--accent-warm)"
            onClick={onOrbClick}
            icon={orbIcon}
          />
        </div>
      </div>
    </>
  );
}
