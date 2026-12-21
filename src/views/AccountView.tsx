import { useRef, useState } from 'react';
import {
  Check,
  Cookie,
  Download,
  Eye,
  Globe,
  Palette,
  Plus,
  Trash2,
  Upload,
  Vibrate,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { sensory } from '../core/audio';
import { downloadShareableCard } from '../core/cardGenerator';
import { SUPPORTED_LOCALES } from '../core/i18n';
import { ACCOUNT_ACCENTS } from '../core/storage';
import type { FontMode, ThemeId } from '../core/types';
import { useBenchmarkStore } from '../hooks/useBenchmarkStore';

const THEME_OPTIONS: Array<{
  id: ThemeId;
  canvas: string;
  surface: string;
  accent: string;
}> = [
  { id: 'obsidian', canvas: '#080B12', surface: '#0F141F', accent: '#06B6D4' },
  { id: 'clinical', canvas: '#F4F7FA', surface: '#FFFFFF', accent: '#0284C7' },
  { id: 'amber', canvas: '#0C0A09', surface: '#171412', accent: '#F59E0B' },
  { id: 'high-contrast', canvas: '#000000', surface: '#0A0D14', accent: '#38BDF8' },
];

export function AccountView() {
  const {
    accounts,
    activeAccount,
    dict,
    locale,
    theme,
    fontMode,
    summary,
    setLocale,
    setTheme,
    setFontMode,
    toggleSound,
    toggleHaptics,
    updateProfile,
    switchAccount,
    createAccount,
    exportBackupJson,
    importBackupJson,
    resetActiveAccountData,
  } = useBenchmarkStore();

  const [nameInput, setNameInput] = useState(activeAccount.displayName);
  const [accentInput, setAccentInput] = useState(activeAccount.accentColor);
  const [savedNotice, setSavedNotice] = useState(false);
  const [newAccName, setNewAccName] = useState('');
  const [importStatus, setImportStatus] = useState<'idle' | 'ok' | 'err'>('idle');
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [resetNotice, setResetNotice] = useState(false);

  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    sensory.hit(2);
    updateProfile(nameInput, accentInput);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccName.trim()) return;
    sensory.levelUp();
    createAccount(newAccName.trim());
    setNameInput(newAccName.trim());
    setNewAccName('');
  };

  const handleExportJson = () => {
    sensory.click();
    const json = exportBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `neurobench-backup-${activeAccount.displayName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const ok = importBackupJson(text);
      setImportStatus(ok ? 'ok' : 'err');
      if (ok) sensory.levelUp();
      else sensory.error();
    } catch {
      setImportStatus('err');
      sensory.error();
    }
    e.target.value = '';
  };

  const fontModes: Array<{ id: FontMode; title: string; desc: string }> = [
    {
      id: 'precision',
      title: dict.account.fontPrecision,
      desc: dict.account.fontPrecisionDesc,
    },
    {
      id: 'hyperlegible',
      title: dict.account.fontHyperlegible,
      desc: dict.account.fontHyperlegibleDesc,
    },
  ];

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
          {dict.account.title}
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">{dict.account.subtitle}</p>
      </div>

      {/* Theme & Visibility Panel (4 Calibrated Themes + Atkinson Hyperlegible Font Mode) */}
      <section
        aria-label={dict.account.appearanceTitle}
        className="p-5 sm:p-6 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] flex flex-col gap-5"
      >
        <div>
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              {dict.account.appearanceTitle}
            </h2>
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            {dict.account.appearanceSubtitle}
          </p>
        </div>

        {/* 4 Themes */}
        <div>
          <div className="text-xs font-medium text-[var(--text-secondary)] mb-2.5">
            {dict.account.themeLabel}
          </div>
          <div
            role="radiogroup"
            aria-label={dict.account.themeLabel}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
          >
            {THEME_OPTIONS.map((opt) => {
              const active = theme === opt.id;
              const descKey = `${opt.id}Desc` as keyof typeof dict.themes;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    sensory.click();
                    setTheme(opt.id);
                  }}
                  className={`p-3.5 rounded-lg border text-left transition-colors flex flex-col justify-between gap-2.5 ${
                    active
                      ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--text-primary)]'
                      : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-secondary)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      {dict.themes[opt.id]}
                    </span>
                    <span className="inline-flex items-center gap-1 shrink-0" aria-hidden="true">
                      <span
                        className="w-3.5 h-3.5 rounded-sm border border-white/20"
                        style={{ backgroundColor: opt.canvas }}
                      />
                      <span
                        className="w-3.5 h-3.5 rounded-sm border border-white/20"
                        style={{ backgroundColor: opt.accent }}
                      />
                    </span>
                  </div>
                  <span className="text-[11px] text-[var(--text-secondary)] leading-snug">
                    {dict.themes[descKey]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Typography Mode */}
        <div className="pt-4 border-t border-[var(--border-subtle)]">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] mb-2.5">
            <Eye className="w-3.5 h-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>{dict.account.fontLabel}</span>
          </div>
          <div
            role="radiogroup"
            aria-label={dict.account.fontLabel}
            className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
          >
            {fontModes.map((fm) => {
              const active = fontMode === fm.id;
              const fontClass =
                fm.id === 'hyperlegible' ? 'nb-font-hyperlegible' : 'nb-font-precision';
              return (
                <button
                  key={fm.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    sensory.click();
                    setFontMode(fm.id);
                  }}
                  className={`p-3.5 rounded-lg border text-left transition-colors ${fontClass} ${
                    active
                      ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--text-primary)]'
                      : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--text-secondary)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      {fm.title}
                    </span>
                    <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
                      Il1 / O0 · 214ms
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)] mt-1 leading-snug">
                    {fm.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Cookie Storage Transparency Notice */}
      <div className="p-4 sm:p-5 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] flex items-start gap-3.5">
        <Cookie className="w-5 h-5 text-[var(--accent-primary)] shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            {dict.account.cookieNoticeTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 leading-relaxed">
            {dict.account.cookieNoticeBody}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Active Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="p-5 sm:p-6 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] flex flex-col gap-4"
        >
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            {dict.account.activeAccount}
          </h2>

          <div>
            <label
              htmlFor="nb-display-name"
              className="block text-xs text-[var(--text-secondary)] mb-1.5"
            >
              {dict.account.displayName}
            </label>
            <input
              id="nb-display-name"
              type="text"
              maxLength={28}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-strong)] focus:border-[var(--accent-primary)] text-sm text-[var(--text-primary)]"
            />
          </div>

          <div className="flex items-center gap-2" role="radiogroup" aria-label="Profile color">
            {ACCOUNT_ACCENTS.map((hex) => (
              <button
                key={hex}
                type="button"
                role="radio"
                aria-checked={accentInput === hex}
                aria-label={`Color ${hex}`}
                onClick={() => setAccentInput(hex)}
                className={`w-8 h-8 rounded-full border-2 transition-transform ${
                  accentInput === hex ? 'border-[var(--text-primary)] scale-110' : 'border-transparent'
                }`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>

          <button
            type="submit"
            className="min-h-[44px] px-4 py-2 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-sm font-semibold flex items-center justify-center gap-2 whitespace-nowrap"
          >
            {savedNotice && <Check className="w-4 h-4" aria-hidden="true" />}
            <span>{savedNotice ? dict.account.saved : dict.account.saveProfile}</span>
          </button>
        </form>

        {/* Language & GitHub Open-Source Localization */}
        <div className="p-5 sm:p-6 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Globe className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                {dict.account.languageTitle}
              </h2>
            </div>
            <p className="text-xs text-[var(--text-secondary)] mb-4">
              {dict.account.languageSubtitle}
            </p>

            <div
              role="radiogroup"
              aria-label={dict.account.languageTitle}
              className="grid grid-cols-2 gap-2.5"
            >
              {SUPPORTED_LOCALES.map((loc) => {
                const active = locale === loc.code;
                return (
                  <button
                    key={loc.code}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => {
                      sensory.click();
                      setLocale(loc.code);
                    }}
                    className={`min-h-[46px] px-3.5 py-2 rounded-lg border text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--text-primary)]'
                        : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {loc.nativeName}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="text-xs text-[var(--text-muted)] leading-relaxed pt-3 border-t border-[var(--border-subtle)]">
            {dict.account.contributeLanguage}
          </p>
        </div>

        {/* Multi-Account Switcher */}
        <div className="p-5 sm:p-6 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] flex flex-col gap-4">
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            {dict.account.switchOrCreate}
          </h2>

          <div className="flex flex-col gap-2">
            {accounts.map((acc) => {
              const isCurrent = acc.accountId === activeAccount.accountId;
              return (
                <button
                  key={acc.accountId}
                  type="button"
                  aria-current={isCurrent ? 'true' : undefined}
                  onClick={() => {
                    sensory.click();
                    switchAccount(acc.accountId);
                    setNameInput(acc.displayName);
                    setAccentInput(acc.accentColor);
                  }}
                  className={`min-h-[48px] px-3.5 py-2 rounded-lg border flex items-center justify-between text-left transition-colors ${
                    isCurrent
                      ? 'bg-[var(--surface-2)] border-[var(--accent-primary)] text-[var(--text-primary)]'
                      : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-7 h-7 rounded-md flex items-center justify-center text-xs font-bold text-[#080B12] shrink-0"
                      style={{ backgroundColor: acc.accentColor }}
                      aria-hidden="true"
                    >
                      {acc.displayName.slice(0, 2).toUpperCase()}
                    </span>
                    <span className="text-sm font-medium truncate">{acc.displayName}</span>
                  </span>
                  <span className="text-xs font-mono text-[var(--text-muted)] whitespace-nowrap">
                    {acc.locale}
                  </span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleCreateAccount} className="flex gap-2">
            <input
              type="text"
              maxLength={24}
              value={newAccName}
              aria-label={dict.account.newAccountPlaceholder}
              onChange={(e) => setNewAccName(e.target.value)}
              placeholder={dict.account.newAccountPlaceholder}
              className="flex-1 min-h-[42px] px-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-strong)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
            <button
              type="submit"
              className="min-h-[42px] px-3.5 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--border-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{dict.account.createAccount}</span>
            </button>
          </form>
        </div>

        {/* Sensory Preferences + Backup + Card PNG */}
        <div className="p-5 sm:p-6 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] flex flex-col justify-between gap-5">
          <div>
            <h2 className="text-base font-semibold text-[var(--text-primary)] mb-3">
              {dict.account.preferencesTitle}
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                aria-pressed={activeAccount.soundEnabled}
                onClick={toggleSound}
                className={`min-h-[46px] px-3.5 rounded-lg border text-xs sm:text-sm font-medium flex items-center justify-center gap-2 whitespace-nowrap ${
                  activeAccount.soundEnabled
                    ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--text-primary)]'
                    : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {activeAccount.soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{activeAccount.soundEnabled ? dict.arena.soundOn : dict.arena.soundOff}</span>
              </button>

              <button
                type="button"
                aria-pressed={activeAccount.hapticsEnabled}
                onClick={toggleHaptics}
                className={`min-h-[46px] px-3.5 rounded-lg border text-xs sm:text-sm font-medium flex items-center justify-center gap-2 whitespace-nowrap ${
                  activeAccount.hapticsEnabled
                    ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--text-primary)]'
                    : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                <Vibrate className="w-4 h-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <span>
                  {activeAccount.hapticsEnabled ? dict.arena.hapticsOn : dict.arena.hapticsOff}
                </span>
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-col gap-2.5">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {dict.account.backupTitle}
            </h3>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  sensory.click();
                  downloadShareableCard(activeAccount, summary, dict);
                }}
                className="min-h-[42px] px-3.5 py-2 rounded-lg bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>{dict.account.downloadCard}</span>
              </button>

              <button
                type="button"
                onClick={handleExportJson}
                className="min-h-[42px] px-3.5 py-2 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--border-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-medium flex items-center gap-1.5 whitespace-nowrap"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>{dict.account.exportJson}</span>
              </button>

              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="min-h-[42px] px-3.5 py-2 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--border-subtle)] border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-medium flex items-center gap-1.5 whitespace-nowrap"
              >
                <Upload className="w-4 h-4" aria-hidden="true" />
                <span>{dict.account.importJson}</span>
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json"
                aria-label={dict.account.importJson}
                onChange={handleImportFile}
                className="hidden"
              />
            </div>

            {importStatus === 'ok' && (
              <p role="status" className="text-xs text-[var(--state-success)]">
                {dict.account.importSuccess}
              </p>
            )}
            {importStatus === 'err' && (
              <p role="alert" className="text-xs text-[var(--state-error)]">
                {dict.account.importError}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Inline-Confirmed Data Reset */}
      <div className="p-5 rounded-xl bg-[var(--surface-1)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            {dict.account.dangerZone}
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            {dict.account.resetAccountData}
          </p>
          {resetNotice && (
            <p role="status" className="text-xs text-[var(--state-success)] mt-1">
              {dict.account.resetDone}
            </p>
          )}
        </div>

        {!confirmingReset ? (
          <button
            type="button"
            onClick={() => setConfirmingReset(true)}
            className="min-h-[42px] px-4 py-2 rounded-lg bg-[var(--state-error)]/15 hover:bg-[var(--state-error)]/25 border border-[var(--state-error)]/40 text-[var(--state-error)] text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>{dict.account.resetAccountData}</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                resetActiveAccountData();
                sensory.error();
                setConfirmingReset(false);
                setResetNotice(true);
                window.setTimeout(() => setResetNotice(false), 2500);
              }}
              className="min-h-[42px] px-4 py-2 rounded-lg bg-[var(--state-error)] text-white text-xs font-semibold whitespace-nowrap"
            >
              {dict.account.confirmReset}
            </button>
            <button
              type="button"
              onClick={() => setConfirmingReset(false)}
              className="min-h-[42px] px-4 py-2 rounded-lg bg-[var(--surface-2)] text-[var(--text-primary)] text-xs font-medium whitespace-nowrap"
            >
              {dict.account.cancelReset}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
