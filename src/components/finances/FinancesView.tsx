'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  Wallet,
  CreditCard,
  Banknote,
  PiggyBank,
  Clock,
  RefreshCw,
  Plus,
  Target,
  Check,
  Trash2,
} from 'lucide-react';
import ScreenHeader from '@/components/ui/ScreenHeader';
import LiquidGlassSheet from '@/components/ui/LiquidGlassSheet';
import LoansView from './LoansView';
import MovementsView from './MovementsView';
import BanksView from './BanksView';
import FormSheet, { Field, SubmitButton, fieldClass } from './FormSheet';
import { longDate, money } from './format';

type FinanceScreen = 'main' | 'loans' | 'movements' | 'banks';

export default function FinancesView() {
  const {
    accountBalances,
    banks,
    savingsGoals,
    addSavingsGoal,
    removeSavingsGoal,
    addSavingsContribution,
    openCaptureSheet,
    triggerHaptic,
  } = useApp();

  const [screen, setScreen] = useState<FinanceScreen>('main');

  // Crear ahorro
  const [isCreatingGoal, setIsCreatingGoal] = useState(false);
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalDate, setGoalDate] = useState('');

  // Aportar a un ahorro
  const [contributeId, setContributeId] = useState<string | null>(null);
  const [contribution, setContribution] = useState('');
  const contributeGoal = savingsGoals.find((g) => g.id === contributeId) ?? null;

  const go = (s: FinanceScreen) => {
    triggerHaptic(20);
    setScreen(s);
  };

  const closeCreate = () => {
    setIsCreatingGoal(false);
    setGoalName('');
    setGoalTarget('');
    setGoalDate('');
  };

  const submitGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseFloat(goalTarget);
    if (!goalName.trim() || isNaN(target) || target <= 0) return;
    addSavingsGoal({
      name: goalName.trim(),
      targetAmount: target,
      targetDate: goalDate ? new Date(`${goalDate}T12:00:00`).toISOString() : '',
    });
    closeCreate();
  };

  const closeContribute = () => {
    setContributeId(null);
    setContribution('');
  };

  const submitContribution = (e: React.FormEvent) => {
    e.preventDefault();
    const v = parseFloat(contribution);
    if (!contributeId || isNaN(v) || v <= 0) return;
    addSavingsContribution(contributeId, v);
    closeContribute();
  };

  // Cuentas: Efectivo siempre + los bancos agregados
  const accounts = [
    { id: 'Efectivo', label: 'Efectivo', value: accountBalances.Efectivo, icon: Banknote, color: '' },
    ...banks.map((b) => ({
      id: b.id,
      label: b.name,
      value: accountBalances.byAccount[b.id] ?? b.initialBalance,
      icon: CreditCard,
      color: b.color,
    })),
  ];

  const others = [
    { id: 'loans' as const, label: 'Préstamos', icon: Clock },
    { id: 'movements' as const, label: 'Movimientos', icon: RefreshCw },
    { id: 'banks' as const, label: 'Bancos', icon: CreditCard },
  ];

  return (
    <div className="space-y-4 pb-24">
      <ScreenHeader
        title="Finanzas"
        icon={Wallet}
        onAdd={() => openCaptureSheet('finances')}
        addLabel="Registrar movimiento"
        addId="btn-finances-add"
      />

      {/* TARJETA HERO: saldo total + cuentas */}
      <section className="mk-hero rounded-2xl p-4 pt-5 space-y-4" aria-label="Saldo total">
        <div className="relative z-10">
          <span className="text-[10px] font-semibold uppercase tracking-widest opacity-80">Saldo total</span>
          <p className="text-[32px] leading-none font-semibold tracking-tight mt-1">
            {money(accountBalances.Total)} <span className="text-[13px] font-semibold align-middle opacity-90">MXN</span>
          </p>
        </div>
        <div
          className={`relative z-10 ${
            accounts.length <= 3 ? `grid gap-2 ${accounts.length === 1 ? 'grid-cols-1' : accounts.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}` : 'flex gap-2 overflow-x-auto no-scrollbar -mx-1 px-1'
          }`}
        >
          {accounts.map(({ id, label, value, icon: Icon, color }) => (
            <div
              key={id}
              className={`rounded-xl px-2.5 py-2.5 bg-white/25 dark:bg-black/25 backdrop-blur-md border border-white/30 text-[color:var(--on-accent)] ${
                accounts.length > 3 ? 'min-w-[108px] shrink-0' : ''
              }`}
            >
              <span className="flex items-center gap-1 text-[8px] font-semibold uppercase tracking-wide opacity-90 truncate">
                {color ? <span className="w-2 h-2 rounded-full shrink-0 border border-white/60" style={{ backgroundColor: color }} /> : <Icon className="w-2.5 h-2.5" />}
                {label}
              </span>
              <span className="block text-[13px] font-semibold mt-1 leading-none truncate">
                {money(value)} <span className="text-[7px] font-semibold opacity-80">MXN</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* AHORROS */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="mk-label text-gray-500 font-semibold">Ahorros</span>
          {savingsGoals.length > 0 && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic(20);
                setIsCreatingGoal(true);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-[#1C1C1E] shadow-sm text-[10px] font-semibold text-[color:var(--accent-warm)] active:scale-95 transition-transform"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2.5} /> Nuevo
            </button>
          )}
        </div>

        {savingsGoals.length === 0 ? (
          <div
            id="btn-create-savings"
            role="button"
            tabIndex={0}
            onClick={() => {
              triggerHaptic(20);
              setIsCreatingGoal(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerHaptic(20);
                setIsCreatingGoal(true);
              }
            }}
            className="w-full bg-white dark:bg-[#1C1C1E] mk-card mk-card-press rounded-2xl p-4 flex items-center gap-3 text-left group cursor-pointer select-none"
          >
            <span className="mk-tile w-11 h-11 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <PiggyBank className="w-5 h-5 text-[color:var(--accent-warm)]" strokeWidth={2.1} />
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-[13px] font-semibold text-[var(--mk-ink)]">Crear un ahorro</span>
              <span className="block text-[11px] text-gray-500 mt-0.5">Define una meta y ve cómo crece</span>
            </span>
            <span className="w-8 h-8 rounded-xl shadow-sm bg-[var(--accent-warm)] text-[color:var(--on-accent)] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <Plus className="w-4 h-4" strokeWidth={2.5} />
            </span>
          </div>
        ) : (
          <div className="space-y-2">
            {savingsGoals.map((g) => {
              const pct = Math.min(100, Math.round((g.currentAmount / Math.max(1, g.targetAmount)) * 100));
              return (
                <div
                  key={g.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    triggerHaptic(20);
                    setContributeId(g.id);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      triggerHaptic(20);
                      setContributeId(g.id);
                    }
                  }}
                  className="w-full bg-white dark:bg-[#1C1C1E] mk-card mk-card-press rounded-2xl p-3.5 space-y-2.5 text-left cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="mk-tile w-9 h-9 rounded-xl shrink-0">
                      <PiggyBank className="w-4 h-4 text-[color:var(--accent-warm)]" />
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-[13px] font-semibold text-[var(--mk-ink)] truncate">{g.name}</span>
                      <span className="block text-[10px] font-medium text-gray-500 truncate">
                        {money(g.currentAmount)} de {money(g.targetAmount)}
                        {g.targetDate ? ` · ${longDate(g.targetDate)}` : ''}
                      </span>
                    </span>
                    <span className="text-[15px] font-semibold text-[color:var(--accent-warm)] shrink-0">{pct}%</span>
                  </div>
                  <div className="relative h-2 rounded-full bg-[#F2F2F7] dark:bg-[#2C2C2E] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--accent-warm)] transition-all duration-700"
                      style={{ width: `${Math.max(pct, g.currentAmount > 0 ? 4 : 0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* OTROS */}
      <section className="space-y-2">
        <span className="mk-label text-gray-500 font-semibold">Otros</span>
        <div className="grid grid-cols-3 gap-2.5">
          {others.map(({ id, label, icon: Icon }) => (
            <div
              key={id}
              id={`btn-finances-${id}`}
              role="button"
              tabIndex={0}
              onClick={() => go(id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  go(id);
                }
              }}
              className="bg-white dark:bg-[#1C1C1E] mk-card mk-card-press rounded-2xl p-3.5 flex flex-col items-center justify-center gap-2 group cursor-pointer text-center select-none"
            >
              <span className="mk-tile w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform">
                <Icon className="w-6 h-6 text-[color:var(--accent-warm)]" strokeWidth={1.9} />
              </span>
              <span className="text-[11px] font-semibold text-[var(--mk-ink)] truncate w-full">{label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Isla flotante: Préstamos / Movimientos / Bancos */}
      <LiquidGlassSheet isOpen={screen !== 'main'} onClose={() => go('main')} maxWidth="max-w-md" isCenter={true}>
        <div className="p-4 sm:p-5 overflow-y-auto no-scrollbar max-h-[78dvh]">
          {screen === 'loans' && <LoansView onBack={() => go('main')} />}
          {screen === 'movements' && <MovementsView onBack={() => go('main')} />}
          {screen === 'banks' && <BanksView onBack={() => go('main')} />}
        </div>
      </LiquidGlassSheet>

      {/* Menú: crear ahorro */}
      <FormSheet isOpen={isCreatingGoal} onClose={closeCreate} title="Crear ahorro" icon={PiggyBank}>
        <form onSubmit={submitGoal} className="space-y-3">
          <Field label="¿Para qué ahorras?">
            <input
              type="text"
              value={goalName}
              onChange={(e) => setGoalName(e.target.value)}
              placeholder="ej. Viaje, Fondo de emergencia"
              className={fieldClass}
              required
            />
          </Field>
          <Field label="Meta ($ MXN)">
            <input
              type="number"
              inputMode="decimal"
              step="any"
              value={goalTarget}
              onChange={(e) => setGoalTarget(e.target.value)}
              placeholder="10,000"
              className={fieldClass}
              required
            />
          </Field>
          <Field label="Fecha objetivo (opcional)">
            <input type="date" value={goalDate} onChange={(e) => setGoalDate(e.target.value)} className={fieldClass} />
          </Field>
          <SubmitButton type="submit" disabled={!goalName.trim() || !(parseFloat(goalTarget) > 0)}>
            <Target className="w-3.5 h-3.5" strokeWidth={2.5} /> Crear ahorro
          </SubmitButton>
        </form>
      </FormSheet>

      {/* Menú: aportar a un ahorro */}
      <FormSheet isOpen={!!contributeGoal} onClose={closeContribute} title={contributeGoal?.name ?? 'Ahorro'} icon={PiggyBank}>
        {contributeGoal && (
          <form onSubmit={submitContribution} className="space-y-3">
            <div className="p-3 rounded-2xl bg-[#F2F2F7] dark:bg-[#2C2C2E] border border-black/5 dark:border-white/10 text-center">
              <p className="text-2xl font-semibold text-[var(--mk-ink)] tracking-tight">{money(contributeGoal.currentAmount)}</p>
              <p className="text-[11px] font-medium text-gray-500 mt-0.5">
                de {money(contributeGoal.targetAmount)} · faltan{' '}
                {money(Math.max(0, contributeGoal.targetAmount - contributeGoal.currentAmount))}
              </p>
            </div>
            <Field label="Aportar ($ MXN)">
              <input
                type="number"
                inputMode="decimal"
                step="any"
                value={contribution}
                onChange={(e) => setContribution(e.target.value)}
                placeholder="500"
                className={fieldClass}
                required
              />
            </Field>
            <SubmitButton type="submit" disabled={!(parseFloat(contribution) > 0)}>
              <Check className="w-3.5 h-3.5 stroke-[2.5]" /> Aportar
            </SubmitButton>
            <button
              type="button"
              onClick={() => {
                removeSavingsGoal(contributeGoal.id);
                closeContribute();
              }}
              className="w-full h-9 rounded-xl shadow-sm text-[11px] font-semibold text-red-500 bg-red-500/10 hover:bg-red-500/15 flex items-center justify-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" /> Eliminar ahorro
            </button>
          </form>
        )}
      </FormSheet>
    </div>
  );
}
