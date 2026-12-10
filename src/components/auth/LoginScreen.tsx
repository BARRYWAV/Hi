'use client';

import React, { useEffect, useState } from 'react';
import { Mail, Lock, Eye, EyeOff, Loader2, Fingerprint } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { GlassFold } from '@/components/ui/glass-fold';

export default function LoginScreen() {
  const { login, signup, setTheme, triggerHaptic, authUser, loginWithBiometrics } = useApp();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [loading, setLoading] = useState(false);

  const isSignup = mode === 'signup';
  const isFormReady = isSignup
    ? Boolean(email.trim() && password.length >= 6)
    : Boolean(email.trim() && password);
  const displayError =
    error ||
    (isSignup && passwordTouched && password.length < 6
      ? 'La contraseña debe tener al menos 6 caracteres'
      : '');

  useEffect(() => {
    setTheme(isSignup ? 'dark' : 'light');
  }, [isSignup, setTheme]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Completa todos los campos');
      return;
    }
    if (isSignup && password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      return;
    }
    triggerHaptic(30);
    setLoading(true);
    const res = isSignup ? await signup('', email, password) : await login(email, password);
    setLoading(false);
    if (!res.success) {
      triggerHaptic([40, 30, 40]);
      setError(res.error || 'No se pudo continuar');
    }
  };

  return (
    <main
      className={`min-h-screen flex flex-col items-center justify-center px-6 py-10 relative overflow-hidden transition-colors duration-300 ${
        isSignup ? 'bg-black text-white' : 'bg-[#F2F2F7] text-[#111827]'
      }`}
    >
      {/* Lienzo de fondo global */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
        <GlassFold
          mode={isSignup ? 'dark' : 'light'}
          className="w-full h-full"
        />
      </div>

      <div
        className={`relative z-10 w-full max-w-sm rounded-3xl backdrop-blur-xl p-7 flex flex-col items-center transition-colors duration-300 ${
          isSignup
            ? 'bg-[#1C1C1E]/90 border border-white/[0.08] shadow-[0_16px_44px_rgba(0,0,0,0.55)]'
            : 'bg-white/90 border border-black/[0.04] shadow-[0_14px_40px_rgba(0,0,0,0.06)]'
        }`}
      >
        {/* Logotipo Hi! solo y sin relieve */}
        <div
          className="w-16 h-16 shrink-0 transition-colors duration-300"
          style={{
            maskImage: 'url(/logo-red.png)',
            WebkitMaskImage: 'url(/logo-red.png)',
            maskSize: 'contain',
            WebkitMaskSize: 'contain',
            maskRepeat: 'no-repeat',
            WebkitMaskRepeat: 'no-repeat',
            maskPosition: 'center',
            WebkitMaskPosition: 'center',
            backgroundColor: '#d62725',
          }}
        />
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[#d62725]">
          Hi!
        </h1>
        <p className="mt-1 text-sm text-gray-500 text-center">
          {isSignup ? 'Crea tu cuenta' : 'Inicia sesión'}
        </p>

        <form onSubmit={submit} className="w-full mt-8 space-y-4" noValidate>
          <label className="block">
            <span className="sr-only">Correo electrónico</span>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                id="auth-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="Correo electrónico"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="neu-input w-full h-14 pl-11 pr-4 rounded-xl text-sm font-semibold outline-none"
              />
            </div>
          </label>

          <label className="block">
            <span className="sr-only">Contraseña</span>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                id="auth-password"
                type={showPw ? 'text' : 'password'}
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                placeholder="Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => setPasswordTouched(true)}
                className="neu-input w-full h-14 pl-11 pr-12 rounded-xl text-sm font-semibold outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-gray-500 hover:text-[var(--text-primary)]"
                aria-label={showPw ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </label>

          {displayError && (
            <p role="alert" className="text-xs font-semibold text-[#d62725] text-center">
              {displayError}
            </p>
          )}

          <button
            id="auth-submit"
            type="submit"
            disabled={loading || !isFormReady}
            className={`w-full h-14 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
              isFormReady
                ? 'bg-[#d62725] hover:bg-[#b8201e] text-white shadow-[0_10px_24px_rgba(214,39,37,0.28)] active:scale-[0.98]'
                : isSignup
                  ? 'bg-[#2C2C2E] text-[#d62725] border border-white/[0.08] shadow-sm cursor-not-allowed'
                  : 'bg-white text-[#d62725] border border-black/[0.06] shadow-sm cursor-not-allowed'
            } ${loading ? 'opacity-70' : ''}`}
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {isSignup ? 'Crear cuenta' : 'Entrar'}
          </button>
        </form>

        {!isSignup && authUser?.biometricsEnabled && (
          <button
            type="button"
            onClick={() => loginWithBiometrics()}
            className="mt-4 flex items-center gap-2 text-xs font-semibold text-gray-500 hover:text-[var(--text-primary)]"
          >
            <Fingerprint className="w-4 h-4" /> Usar Face ID / Touch ID
          </button>
        )}

        <button
          id="auth-toggle-mode"
          type="button"
          onClick={() => {
            setError('');
            setPasswordTouched(false);
            setMode(isSignup ? 'login' : 'signup');
          }}
          className="mt-5 text-sm font-semibold text-gray-500 hover:text-[#d62725] transition-colors"
        >
          {isSignup ? 'Ya tengo cuenta' : 'Crear cuenta'}
        </button>
      </div>
    </main>
  );
}
