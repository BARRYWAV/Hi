'use client';

import React, { useEffect } from 'react';
import { Glass } from 'glisse';
import { useApp, type AppTab } from '@/context/AppContext';
import {
  Home,
  LayoutGrid,
  Calendar,
  Plus,
  LogOut,
  Settings,
  User as UserIcon,
} from 'lucide-react';
import Image from 'next/image';
import QuickCaptureSheet from '@/components/modals/QuickCaptureSheet';
import WorkoutPlayerModal from '@/components/workout/WorkoutPlayerModal';
import SettingsView from '@/components/settings/SettingsView';
import LiquidGlassSheet from '@/components/ui/LiquidGlassSheet';
import LiquidGlassTabBar from '@/components/ui/liquid-glass/LiquidGlassTabBar';
import { GlassFold } from '@/components/ui/glass-fold';
import { applyAccent, loadSettings } from '@/lib/settings';

const NAV_ITEMS = [
  { id: 'home', label: 'Dashboard', icon: Home },
  { id: 'calendar', label: 'Calendario', icon: Calendar },
  { id: 'apps', label: 'Apps', icon: LayoutGrid },
] as const;

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const {
    activeUser,
    authUser,
    logout,
    currentTab,
    setCurrentTab,
    openCaptureSheet,
    triggerHaptic,
    theme,
    setLifestyleSubView,
    isCaptureSheetOpen,
    isWorkoutPlayerOpen,
  } = useApp();

  const [isKeyboardVisible, setIsKeyboardVisible] = React.useState(false);
  const [isModalActive, setIsModalActive] = React.useState(false);

  // Detección precisa de teclado virtual en iPhone / iOS y modales abiertos
  useEffect(() => {
    // 1. Detectar cuando un campo de texto toma o pierde el foco
    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        setIsKeyboardVisible(true);
        document.body.classList.add('keyboard-visible');
      }
    };

    const handleFocusOut = () => {
      setTimeout(() => {
        const active = document.activeElement as HTMLElement | null;
        const isEditing =
          active &&
          (active.tagName === 'INPUT' ||
            active.tagName === 'TEXTAREA' ||
            active.tagName === 'SELECT' ||
            active.isContentEditable);
        if (!isEditing) {
          setIsKeyboardVisible(false);
          document.body.classList.remove('keyboard-visible');
        }
      }, 80);
    };

    // 2. Detectar redimensionamiento del visualViewport en iOS Safari / PWA
    const handleViewportChange = () => {
      if (!window.visualViewport) return;
      const heightDiff = window.innerHeight - window.visualViewport.height;
      if (heightDiff > 120) {
        setIsKeyboardVisible(true);
        document.body.classList.add('keyboard-visible');
      } else {
        const active = document.activeElement as HTMLElement | null;
        const isEditing =
          active &&
          (active.tagName === 'INPUT' ||
            active.tagName === 'TEXTAREA' ||
            active.tagName === 'SELECT' ||
            active.isContentEditable);
        if (!isEditing) {
          setIsKeyboardVisible(false);
          document.body.classList.remove('keyboard-visible');
        }
      }
    };

    // 3. Listener para eventos de apertura de modales
    const handleModalChange = (e: Event) => {
      const custom = e as CustomEvent<{ isOpen?: boolean }>;
      setIsModalActive(Boolean(custom.detail?.isOpen));
    };

    window.addEventListener('focusin', handleFocusIn);
    window.addEventListener('focusout', handleFocusOut);
    window.addEventListener('app-modal-change', handleModalChange);

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleViewportChange);
      window.visualViewport.addEventListener('scroll', handleViewportChange);
    }

    return () => {
      window.removeEventListener('focusin', handleFocusIn);
      window.removeEventListener('focusout', handleFocusOut);
      window.removeEventListener('app-modal-change', handleModalChange);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handleViewportChange);
        window.visualViewport.removeEventListener('scroll', handleViewportChange);
      }
    };
  }, []);

  const shouldHideDock =
    isCaptureSheetOpen || isWorkoutPlayerOpen || isKeyboardVisible || isModalActive;

  const [previousTab, setPreviousTab] = React.useState<AppTab>('home');
  const [isSettingsOpen, setIsSettingsOpen] = React.useState(false);

  // Si algún componente invoca setCurrentTab('settings') (ej. Avatar en Dashboard),
  // abrimos la isla flotante centrada de Ajustes sin desmontar la vista de fondo.
  useEffect(() => {
    if (currentTab === 'settings') {
      setIsSettingsOpen(true);
      setCurrentTab(previousTab && previousTab !== 'settings' ? previousTab : 'home');
    }
  }, [currentTab, previousTab, setCurrentTab]);

  // Preferencias de Ajustes → Diseño (acento visual)
  useEffect(() => {
    const s = loadSettings();
    applyAccent(s.accent);
    if (typeof document !== 'undefined') {
      document.documentElement.removeAttribute('data-density');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isTabActive = (id: string) =>
    (id === 'settings' && isSettingsOpen) ||
    currentTab === id ||
    (id === 'apps' &&
      (currentTab === 'apps' ||
        currentTab === 'meals' ||
        currentTab === 'finances' ||
        currentTab === 'workout' ||
        currentTab === 'lifestyle'));

  // El botón (+) abre la captura rápida
  const handleFabCapture = () => {
    openCaptureSheet('habits', false);
  };

  const goTo = (id: (typeof NAV_ITEMS)[number]['id'] | 'settings') => {
    triggerHaptic(20);
    if (id === 'settings') {
      setIsSettingsOpen(true);
      return;
    }
    setIsSettingsOpen(false);
    setPreviousTab(id);
    setCurrentTab(id);
  };

  const toggleSettings = () => {
    triggerHaptic(20);
    setIsSettingsOpen((v) => !v);
  };

  const handleLogout = () => {
    triggerHaptic(50);
    logout();
  };

  return (
    <div className="min-h-screen bg-[#F2F2F7] dark:bg-black text-[var(--text-primary)] flex flex-col lg:flex-row transition-colors duration-300 relative overflow-hidden">
      {/* Lienzo de fondo global */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
        <GlassFold
          mode={theme === 'light' ? 'light' : 'dark'}
          className="w-full h-full"
        />
      </div>

      {/* ========================================================= */}
      {/* DESKTOP SIDEBAR                                           */}
      {/* ========================================================= */}
      <aside className="hidden lg:flex w-76 flex-col justify-between p-6 bg-white/70 dark:bg-zinc-900/70 backdrop-blur-lg border-r border-white/20 shrink-0 sticky top-0 h-screen transition-all duration-300 z-20">
        {/* Brand Logo & Sync Badge */}
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Logotipo Hi! */}
              <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#1C1C1E] shadow-sm flex items-center justify-center p-2 border border-black/5 dark:border-white/10 shrink-0 transition-transform hover:scale-105 active:scale-95 duration-200">
                <div
                  className="w-full h-full shrink-0 transition-colors duration-300"
                  style={{
                    maskImage: 'url(/logo-red.png)',
                    WebkitMaskImage: 'url(/logo-red.png)',
                    maskSize: 'contain',
                    WebkitMaskSize: 'contain',
                    maskRepeat: 'no-repeat',
                    WebkitMaskRepeat: 'no-repeat',
                    maskPosition: 'center',
                    WebkitMaskPosition: 'center',
                    backgroundColor: 'var(--accent-warm)',
                  }}
                />
              </div>
              <div>
                <h2 className="text-base font-semibold tracking-tight text-[color:var(--accent-warm)] transition-colors duration-300">
                  Hi!
                </h2>
                <p className="text-[11px] text-gray-500 font-medium">
                  {authUser?.isPaired
                    ? `${activeUser.displayName} & ${authUser.partnerName}`
                    : 'Espacio Personal'}
                </p>
              </div>
            </div>

            {/* Settings in sidebar top */}
            <div className="flex items-center gap-1.5">
              <button
                id="btn-settings-desktop"
                type="button"
                onClick={toggleSettings}
                aria-label={isSettingsOpen ? 'Salir de Ajustes' : 'Ajustes'}
                title={isSettingsOpen ? 'Salir de Ajustes' : 'Ajustes'}
                className={`w-8 h-8 rounded-xl shadow-sm flex items-center justify-center border transition-all active:scale-95 ${
                  isSettingsOpen
                    ? 'lg-btn-accent text-[color:var(--on-accent)] border-transparent'
                    : 'lg-btn-frosted text-[color:var(--accent-warm)] border-[var(--mk-field-border)]'
                }`}
              >
                <Settings className="w-4 h-4" strokeWidth={2.2} />
              </button>
            </div>
          </div>

          {/* Account Card (Desktop) */}
          <div className="p-3.5 rounded-2xl bg-white dark:bg-[#1C1C1E] mk-card space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                Mi cuenta
              </span>
              <button
                id="btn-logout-desktop"
                onClick={handleLogout}
                className="text-[11px] font-semibold text-[#d62725] dark:text-[color:var(--accent-warm)] hover:opacity-80 inline-flex w-fit items-center gap-1 px-2.5 py-1 rounded-lg transition-opacity"
                title="Salir"
              >
                <LogOut className="w-3.5 h-3.5" /> Salir
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl overflow-hidden border border-[color:var(--accent-warm)] p-0.5 shadow-sm shrink-0 bg-[var(--mk-tile)] flex items-center justify-center">
                {activeUser.avatarUrl ? (
                  <Image
                    src={activeUser.avatarUrl}
                    alt={activeUser.displayName || 'Usuario'}
                    width={44}
                    height={44}
                    className="w-full h-full rounded-lg object-cover"
                  />
                ) : (
                  <UserIcon className="w-5 h-5 text-[color:var(--accent-warm)]" />
                )}
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-semibold truncate text-[var(--text-primary)]">
                  {activeUser.displayName || 'Usuario'}
                </h4>
                <span className="text-[10px] text-gray-500 font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {authUser?.isPaired ? `Vinculado con ${authUser.partnerName}` : 'Sin pareja vinculada'}
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5 pt-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = isTabActive(item.id);
              return (
                <button
                  key={item.id}
                  id={`nav-desktop-${item.id}`}
                  onClick={() => goTo(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl font-semibold text-xs transition-all touch-target-lg lg-btn shadow-sm ${
                    isActive
                      ? 'lg-btn-accent'
                      : 'text-gray-500 hover:text-[var(--text-primary)] hover:bg-[var(--mk-tile)]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Quick FAB capture trigger on desktop */}
        <div className="pt-4 border-t border-[var(--mk-border)] space-y-2.5">
          <button
            onClick={handleFabCapture}
            className="w-full py-3.5 rounded-xl lg-btn lg-btn-primary text-[#ebe2b7] font-semibold text-xs flex items-center justify-center gap-2 transition-all touch-target-lg shadow-sm"
          >
            <Plus className="w-4 h-4" /> Captura Rápida
          </button>
          <div className="text-[10px] text-gray-500 text-center font-medium">
            PWA Ready • Railway PostgreSQL
          </div>
        </div>
      </aside>

      {/* Mobile Top Header: Liquid Glass HIG (bg-white/70 backdrop-blur-lg border border-white/20) */}
      <div
        id="mobile-top-header"
        className="lg:hidden fixed top-[calc(0.75rem+env(safe-area-inset-top,0px))] inset-x-3 z-30 max-w-md mx-auto pointer-events-none"
      >
        <Glass
          role="banner"
          className="pointer-events-auto rounded-full px-4 py-2 flex items-center justify-between gap-2 bg-white/70 dark:bg-zinc-900/70 backdrop-blur-lg border border-black/[0.06] dark:border-white/[0.06] shadow-sm transition-all duration-300"
        >
          <button
            type="button"
            onClick={() => goTo('home')}
            className="flex items-center gap-2 active:scale-95 transition-transform cursor-pointer"
            aria-label="Ir al Dashboard"
          >
            <div
              className="w-6 h-6 shrink-0 transition-colors duration-300"
              style={{
                maskImage: 'url(/logo-red.png)',
                WebkitMaskImage: 'url(/logo-red.png)',
                maskSize: 'contain',
                WebkitMaskSize: 'contain',
                maskRepeat: 'no-repeat',
                WebkitMaskRepeat: 'no-repeat',
                maskPosition: 'center',
                WebkitMaskPosition: 'center',
                backgroundColor: 'var(--accent-warm)',
              }}
            />
            <span className="text-[14px] font-semibold tracking-tight text-[color:var(--accent-warm)] transition-colors duration-300">
              Hi!
            </span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              id="btn-settings-mobile"
              type="button"
              onClick={toggleSettings}
              aria-label={isSettingsOpen ? 'Salir de Ajustes' : 'Ajustes'}
              title={isSettingsOpen ? 'Salir de Ajustes' : 'Ajustes'}
              className={`w-8 h-8 rounded-xl shadow-sm flex items-center justify-center transition-all active:scale-95 cursor-pointer ${
                isSettingsOpen
                  ? 'bg-[var(--accent-warm)] text-[color:var(--on-accent)]'
                  : 'text-[var(--mk-ink)] hover:bg-black/[0.05] dark:hover:bg-white/[0.1] active:bg-black/[0.08]'
              }`}
            >
              <Settings className="w-4 h-4" strokeWidth={2.2} />
            </button>
          </div>
        </Glass>
      </div>

      {/* ========================================================= */}
      {/* MAIN VIEW CONTENT AREA                                    */}
      {/* ========================================================= */}
      <main className="flex-1 flex flex-col min-w-0 bg-transparent pb-24 lg:pb-0 transition-colors duration-300 relative z-10">
        {/* Scrollable Page Body */}
        <div className="flex-1 max-w-5xl w-full mx-auto px-4 pt-[calc(4.75rem+env(safe-area-inset-top,0px))] lg:pt-6 pb-4 sm:p-6 lg:p-8">
          {children}
        </div>
      </main>

      {/* ========================================================= */}
      {/* MOBILE DOCK: Liquid Glass TabBar + Botón (+) (56px igual) */}
      {/* ========================================================= */}
      <LiquidGlassTabBar
        hidden={shouldHideDock}
        activeId={
          currentTab === 'calendar'
            ? 'calendar'
            : currentTab === 'apps' ||
              currentTab === 'meals' ||
              currentTab === 'finances' ||
              currentTab === 'workout' ||
              currentTab === 'lifestyle'
            ? 'apps'
            : 'home'
        }
        onChange={(id) => goTo(id as (typeof NAV_ITEMS)[number]['id'])}
        onOrbClick={handleFabCapture}
        orbLabel="Captura rápida"
        orbIcon={<Plus className="w-6 h-6 stroke-[2.5]" />}
        items={[
          {
            id: 'home',
            label: 'Dashboard',
            icon: <Home className="w-5 h-5" strokeWidth={2.2} />,
          },
          {
            id: 'calendar',
            label: 'Calendario',
            icon: <Calendar className="w-5 h-5" strokeWidth={2.2} />,
          },
          {
            id: 'apps',
            label: 'Apps',
            icon: <LayoutGrid className="w-5 h-5" strokeWidth={2.2} />,
          },
        ]}
      />

      {/* Islas Flotantes Globales (Centradas) */}
      <QuickCaptureSheet />
      <LiquidGlassSheet
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        maxWidth="max-w-[380px]"
        isCenter={true}
      >
        <SettingsView onClose={() => setIsSettingsOpen(false)} />
      </LiquidGlassSheet>
      <WorkoutPlayerModal />
    </div>
  );
}
