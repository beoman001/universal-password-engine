import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Code2,
  Cpu,
  EyeOff,
  Globe,
  Layers,
  Lock,
  Moon,
  Server,
  ShieldAlert,
  Sliders,
  Sparkles,
  Sun,
  Terminal,
  Wrench,
} from 'lucide-react';
import {
  POLICY_PRESETS,
  type EvaluationResult,
  type PasswordPolicy,
  type PolicyPresetName,
} from '@universal-password-engine/core';
import { CodeBlock, PasswordChecker } from './components/PasswordChecker';
import { EnginePipelineDiagram, UpeLogo } from './components/Brand';

type Page = 'home' | 'demo' | 'docs' | 'about';

const REPO_URL = 'https://github.com/universal-password-engine/universal-password-engine';

const NAV_ITEMS: { id: Page; label: string }[] = [
  { id: 'home', label: 'Overview' },
  { id: 'demo', label: 'Playground' },
  { id: 'docs', label: 'Docs' },
  { id: 'about', label: 'Security & About' },
];

function getInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'dark';
  try {
    const stored = window.localStorage.getItem('upe-demo-theme');
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // ignore storage restrictions
  }
  return 'dark'; // Dark-first futuristic cybersecurity default
}

export function App() {
  const [page, setPage] = useState<Page>('home');
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('upe-demo-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const navigate = (next: Page) => {
    setPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-slate-50 text-slate-950 transition-colors dark:bg-[#03060d] dark:text-slate-100">
      {/* Ambient top lighting */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 hidden dark:block">
        <div className="absolute left-1/2 top-[-14rem] h-[34rem] w-[64rem] -translate-x-1/2 rounded-full bg-cyan-500/12 blur-[120px]" />
        <div className="absolute right-[-10rem] top-[18rem] h-[28rem] w-[36rem] rounded-full bg-violet-600/12 blur-[120px]" />
      </div>

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-cyan-500 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-950"
      >
        Skip to content
      </a>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 upe-glass dark:border-white/[0.08] dark:bg-[#03060d]/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-2.5 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-cyan-400"
          >
            <UpeLogo className="h-9 w-9 shrink-0" />
            <span className="hidden sm:block">
              <span className="block text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                Universal Password Engine
              </span>
              <span className="block font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-cyan-700 dark:text-cyan-400">
                Zero-Network · Open Source
              </span>
            </span>
          </button>

          <nav aria-label="Main navigation" className="flex items-center gap-1 overflow-x-auto">
            {NAV_ITEMS.map((item) => {
              const active = page === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition sm:px-3.5 sm:text-sm focus-visible:outline-2 focus-visible:outline-cyan-400 ${
                    active
                      ? 'bg-slate-900 text-white dark:bg-gradient-to-r dark:from-cyan-500/20 dark:to-violet-500/20 dark:text-cyan-200 dark:ring-1 dark:ring-cyan-400/35'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="hidden rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 md:inline-flex dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"
            >
              GitHub
            </a>
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-cyan-400 dark:border-white/15 dark:text-slate-300 dark:hover:bg-white/10"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main id="main-content">
        {page === 'home' && <HomePage onNavigate={navigate} />}
        {page === 'demo' && <DemoPage />}
        {page === 'docs' && <DocsPage />}
        {page === 'about' && <AboutPage onNavigate={navigate} />}
      </main>

      {/* Footer */}
      <footer className="mt-24 border-t border-slate-200 bg-white py-12 text-sm text-slate-600 dark:border-white/[0.08] dark:bg-[#02040a] dark:text-slate-400">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-start sm:justify-between sm:px-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <UpeLogo className="h-7 w-7" />
              <span className="font-bold text-slate-900 dark:text-white">
                Universal Password Engine
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              One Engine. Every Website. Better Password Experiences. · MIT License
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs">
              <button
                type="button"
                onClick={() => navigate('demo')}
                className="hover:text-cyan-600 dark:hover:text-cyan-300"
              >
                Playground
              </button>
              <button
                type="button"
                onClick={() => navigate('docs')}
                className="hover:text-cyan-600 dark:hover:text-cyan-300"
              >
                Documentation
              </button>
              <button
                type="button"
                onClick={() => navigate('about')}
                className="hover:text-cyan-600 dark:hover:text-cyan-300"
              >
                Security Policy
              </button>
              <a
                href={REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="hover:text-cyan-600 dark:hover:text-cyan-300"
              >
                GitHub
              </a>
            </div>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Client-side evaluation executes strictly in your browser memory. UPE is never a
            substitute for server-side password validation, TLS, rate limiting, MFA, or modern
            hashing (Argon2id, scrypt, or bcrypt).
          </p>
        </div>
      </footer>
    </div>
  );
}

function HomePage({ onNavigate }: { onNavigate: (p: Page) => void }) {
  const [heroPreset, setHeroPreset] = useState<PolicyPresetName>('SMART');

  const features = [
    {
      icon: Lock,
      title: 'Zero-Network Core',
      desc: 'No fetch, XHR, WebSockets, beacons, cookies, localStorage, or telemetry. Passwords never leave browser RAM.',
    },
    {
      icon: Cpu,
      title: 'One Shared Engine',
      desc: 'JS SDK, Web Component, React, Vue 3, and WordPress all reuse @universal-password-engine/core.',
    },
    {
      icon: Sparkles,
      title: 'Smart Mode & Passphrases',
      desc: 'Rewards length, unpredictability, and memorable multi-word passphrases over forced symbol complexity.',
    },
    {
      icon: Sliders,
      title: 'Configurable Policies',
      desc: 'Start with BASIC, STANDARD, ADVANCED, or SMART presets and tune length, patterns, banned terms, and thresholds.',
    },
    {
      icon: EyeOff,
      title: 'Sanitized Diagnostics',
      desc: 'Raw passwords and zxcvbn match tokens are stripped from every result, callback, event, and log summary.',
    },
    {
      icon: Server,
      title: 'Backend Validation Helper',
      desc: 'Includes pure server-side validation utilities websites run inside their own backend before Argon2id/scrypt hashing.',
    },
  ];

  const integrations = [
    { name: 'JavaScript SDK', pkg: 'universal-password-engine', desc: 'Drop-in form attachment & IIFE bundle.' },
    { name: 'Web Component', pkg: '@universal-password-engine/web-component', desc: 'Shadow DOM <upe-password-field>.' },
    { name: 'React', pkg: '@universal-password-engine/react', desc: 'Controlled/uncontrolled <PasswordField> & hook.' },
    { name: 'Vue 3', pkg: '@universal-password-engine/vue', desc: 'Reactive composable & <UpePasswordField>.' },
    { name: 'WordPress Plugin', pkg: 'plugins/wordpress/', desc: 'Admin settings, shortcode & offline bundle.' },
    { name: 'Server Helper', pkg: '@universal-password-engine/core', desc: 'Pure backend validator before hashing.' },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="upe-cyber-grid relative border-b border-slate-200/80 dark:border-white/[0.06]">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-22">
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-xs font-semibold text-cyan-800 dark:text-cyan-300">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" aria-hidden="true" />
              Open-Source Cybersecurity Infrastructure · MIT
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08] dark:text-white">
              One Engine.{' '}
              <span className="bg-gradient-to-r from-cyan-500 via-sky-400 to-violet-500 bg-clip-text text-transparent dark:from-cyan-300 dark:via-sky-300 dark:to-violet-400">
                Every Website.
              </span>{' '}
              Better Password Experiences.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              Evaluate password quality locally in the browser with zero network calls, Smart Mode
              passphrases, and WCAG 2.2 AA-oriented UI adapters for HTML, Web Components, React,
              Vue, and WordPress.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('demo')}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
              >
                Launch Playground
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('docs')}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-cyan-400 dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.09]"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                Documentation
              </button>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 font-mono text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <span>Zero external APIs</span>
              <span>@zxcvbn-ts v4</span>
              <span>TypeScript strict</span>
              <span>36 passing tests</span>
            </div>
          </div>

          {/* Interactive Hero Preview */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-slate-200 bg-white/95 p-5 shadow-xl sm:p-6 dark:border-white/10 dark:bg-[#080e1f]/85 dark:upe-glow-cyan upe-glass">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-white/[0.08]">
                <span className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-cyan-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
                  Live Local Engine
                </span>
                <div className="flex flex-wrap gap-1" role="group" aria-label="Preset selector">
                  {(['BASIC', 'STANDARD', 'ADVANCED', 'SMART'] as PolicyPresetName[]).map(
                    (preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setHeroPreset(preset)}
                        className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                          heroPreset === preset
                            ? 'bg-cyan-500 text-slate-950'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/[0.12]'
                        }`}
                      >
                        {preset}
                      </button>
                    )
                  )}
                </div>
              </div>
              <PasswordChecker policy={heroPreset} compact />
            </div>
          </div>
        </div>
      </section>

      {/* Animated Architecture Pipeline */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <EnginePipelineDiagram />
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-cyan-600 dark:text-cyan-400">
            Capabilities
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl dark:text-white">
            Security engineering without password friction
          </h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-cyan-500/40 dark:border-white/[0.08] dark:bg-[#080e1f]/60 dark:hover:border-cyan-400/40"
              >
                <span className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-500/25 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  {f.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {f.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Install */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-3 lg:col-span-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-violet-600 dark:text-violet-400">
              Developer First
            </p>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl dark:text-white">
              Integrate in minutes
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Zero config to start. Ship the same deterministic engine to your browser forms, Web
              Components, React/Vue apps, WordPress site, and Node.js backend validator.
            </p>
          </div>
          <div className="lg:col-span-7">
            <CodeBlock
              language="ts"
              code={`import { attachToInput } from 'universal-password-engine';

const handle = attachToInput('#password', {
  policy: { preset: 'SMART', minLength: 12 },
  preventSubmit: true,
  onEvaluate(result) {
    // Sanitized result — NEVER contains raw password
    return result.valid;
  },
});`}
            />
          </div>
        </div>
      </section>

      {/* Privacy Guarantee vs Host Security */}
      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="grid gap-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:grid-cols-2 dark:border-white/[0.08] dark:bg-[#080e1f]/70">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
              <Lock className="h-4 w-4" aria-hidden="true" />
              We check your password. We never receive it.
            </div>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              The core engine has zero network capability and never saves passwords in databases,
              localStorage, sessionStorage, cookies, analytics, console logs, or error reports.
            </p>
          </div>
          <div className="space-y-2.5 border-t border-slate-200 pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0 dark:border-white/10">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-amber-700 dark:text-amber-300">
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              Integrating website responsibilities
            </div>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Browser evaluation improves UX and cannot stop direct API bypasses or compromised
              hosts. Always enforce policies server-side over HTTPS, deploy strict CSP, enable MFA,
              and hash passwords with Argon2id, scrypt, or bcrypt.
            </p>
          </div>
        </div>
      </section>

      {/* Integrations */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl dark:text-white">
              One engine, every stack
            </h2>
            <p className="mt-1 text-slate-600 dark:text-slate-400">
              Consistent policy behavior across frontend and backend.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('docs')}
            className="text-sm font-semibold text-cyan-700 hover:underline dark:text-cyan-300"
          >
            Browse all guides →
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {integrations.map((item) => (
            <div
              key={item.name}
              className="rounded-xl border border-slate-200 bg-white p-5 transition hover:border-violet-500/40 dark:border-white/[0.08] dark:bg-[#080e1f]/50 dark:hover:border-violet-400/40"
            >
              <p className="font-semibold text-slate-900 dark:text-white">{item.name}</p>
              <p className="mt-1 font-mono text-xs text-cyan-700 dark:text-cyan-300">{item.pkg}</p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function DemoPage() {
  const [preset, setPreset] = useState<PolicyPresetName>('SMART');
  const [custom, setCustom] = useState<PasswordPolicy>({ ...POLICY_PRESETS.SMART });
  const [bannedText, setBannedText] = useState('');
  const [latestResult, setLatestResult] = useState<EvaluationResult | null>(null);

  const selectPreset = (next: PolicyPresetName) => {
    setPreset(next);
    setCustom({ ...POLICY_PRESETS[next] });
  };

  const effectivePolicy = useMemo<PasswordPolicy>(() => {
    const words = bannedText
      .split(',')
      .map((w) => w.trim())
      .filter(Boolean);
    return { ...custom, preset, customBannedWords: words };
  }, [custom, preset, bannedText]);

  return (
    <section className="mx-auto max-w-6xl space-y-8 px-4 py-12 sm:px-6">
      <div className="max-w-2xl">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-cyan-600 dark:text-cyan-400">
          Interactive Sandbox
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl dark:text-white">
          Live Policy Playground
        </h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Configure presets, Smart Mode, and custom constraints. Every keystroke stays in local
          browser memory — zero passwords are stored, logged, placed in URLs, or sent externally.
        </p>
      </div>

      {/* Presets */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {(
          [
            { name: 'BASIC', desc: 'General sites · min 8 chars' },
            { name: 'STANDARD', desc: 'Typical accounts · min 10 chars' },
            { name: 'ADVANCED', desc: 'Sensitive accounts · min 14 chars' },
            { name: 'SMART', desc: 'Passphrase-first · no forced classes' },
          ] as { name: PolicyPresetName; desc: string }[]
        ).map((item) => (
          <button
            key={item.name}
            type="button"
            onClick={() => selectPreset(item.name)}
            className={`rounded-xl border p-4 text-left transition focus-visible:outline-2 focus-visible:outline-cyan-400 ${
              preset === item.name
                ? 'border-cyan-500 bg-cyan-500/10 dark:border-cyan-400 dark:shadow-[0_0_24px_-8px_rgba(34,211,238,0.45)]'
                : 'border-slate-200 bg-white hover:border-slate-300 dark:border-white/[0.08] dark:bg-[#080e1f]/60 dark:hover:border-white/20'
            }`}
          >
            <div className="text-sm font-bold text-slate-900 dark:text-white">{item.name}</div>
            <div className="mt-1 text-xs text-slate-600 dark:text-slate-400">{item.desc}</div>
          </button>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#080e1f]/80 dark:upe-glow-cyan upe-glass">
            <PasswordChecker policy={effectivePolicy} onResultChange={setLatestResult} />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#080e1f]/60">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Sanitized Evaluation Result
              </h2>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                transmitted: false
              </span>
            </div>
            <pre className="max-h-72 overflow-auto rounded-xl border border-white/10 bg-[#040710] p-4 text-xs text-cyan-100">
              {JSON.stringify(
                latestResult
                  ? {
                      valid: latestResult.valid,
                      score: latestResult.score,
                      strengthLabel: latestResult.strengthLabel,
                      mode: latestResult.mode,
                      preset: latestResult.preset,
                      length: latestResult.length,
                      guessesLog10: latestResult.guessesLog10,
                      crackTimeDisplay: latestResult.crackTimeDisplay,
                      passphrase: latestResult.passphrase,
                      weaknessCodes: latestResult.weaknessCodes,
                      characterClasses: latestResult.characterClasses,
                      privacy: latestResult.privacy,
                    }
                  : {},
                null,
                2
              )}
            </pre>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#080e1f]/70">
            <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
              <Sliders className="h-4 w-4 text-cyan-500" aria-hidden="true" />
              Policy Controls
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1 text-sm">
                <span className="font-medium">Mode</span>
                <select
                  value={custom.mode ?? 'strict'}
                  onChange={(e) =>
                    setCustom((c) => ({ ...c, mode: e.target.value as 'strict' | 'smart' }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-white/15 dark:bg-[#050a16]"
                >
                  <option value="smart">Smart Mode</option>
                  <option value="strict">Strict Mode</option>
                </select>
              </label>

              <label className="space-y-1 text-sm">
                <span className="font-medium">Min Score (0–4)</span>
                <select
                  value={custom.minScore ?? 2}
                  onChange={(e) =>
                    setCustom((c) => ({
                      ...c,
                      minScore: Number(e.target.value) as 0 | 1 | 2 | 3 | 4,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-white/15 dark:bg-[#050a16]"
                >
                  <option value={0}>0 — Very weak</option>
                  <option value={1}>1 — Weak</option>
                  <option value={2}>2 — Fair</option>
                  <option value={3}>3 — Strong</option>
                  <option value={4}>4 — Very strong</option>
                </select>
              </label>

              <label className="space-y-1 text-sm">
                <span className="font-medium">Min Length: {custom.minLength ?? 10}</span>
                <input
                  type="range"
                  min={4}
                  max={32}
                  value={custom.minLength ?? 10}
                  onChange={(e) =>
                    setCustom((c) => ({ ...c, minLength: Number(e.target.value) }))
                  }
                  className="w-full accent-cyan-500"
                />
              </label>

              <label className="space-y-1 text-sm">
                <span className="font-medium">Max Length: {custom.maxLength ?? 128}</span>
                <input
                  type="number"
                  min={8}
                  max={512}
                  value={custom.maxLength ?? 128}
                  onChange={(e) =>
                    setCustom((c) => ({ ...c, maxLength: Number(e.target.value) }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 dark:border-white/15 dark:bg-[#050a16]"
                />
              </label>
            </div>

            <div className="space-y-2 border-t border-slate-200 pt-4 text-sm dark:border-white/10">
              <p className="font-medium">Rule Flags</p>
              {custom.mode === 'smart' && (
                <p className="text-xs text-cyan-700 dark:text-cyan-300/90">
                  Smart Mode prioritizes length and unpredictability instead of forcing character
                  categories.
                </p>
              )}
              {(
                [
                  ['requireUppercase', 'Require uppercase letter'],
                  ['requireLowercase', 'Require lowercase letter'],
                  ['requireNumbers', 'Require number (0–9)'],
                  ['requireSpecialChars', 'Require special character'],
                  ['allowSpaces', 'Allow spaces (passphrases)'],
                  ['checkCommonPasswords', 'Reject common passwords'],
                  ['checkRepeatedCharacters', 'Detect repeated characters'],
                  ['checkSequentialPatterns', 'Detect sequential patterns'],
                  ['passphraseSupport', 'Enable passphrase support'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={Boolean(custom[key])}
                    disabled={
                      custom.mode === 'smart' &&
                      (key === 'requireUppercase' ||
                        key === 'requireLowercase' ||
                        key === 'requireNumbers' ||
                        key === 'requireSpecialChars')
                    }
                    onChange={(e) => setCustom((c) => ({ ...c, [key]: e.target.checked }))}
                    className="h-4 w-4 rounded border-slate-300 accent-cyan-500"
                  />
                  <span className="text-slate-700 dark:text-slate-300">{label}</span>
                </label>
              ))}
            </div>

            <label className="block space-y-1 border-t border-slate-200 pt-4 text-sm dark:border-white/10">
              <span className="font-medium">Custom banned words (comma-separated)</span>
              <input
                type="text"
                value={bannedText}
                onChange={(e) => setBannedText(e.target.value)}
                placeholder="acme, mycompany, brand"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-white/15 dark:bg-[#050a16]"
              />
            </label>
          </div>
        </div>
      </div>
    </section>
  );
}

function DocsPage() {
  const [section, setSection] = useState<string>('install');

  const sections = [
    { id: 'install', label: 'Installation', icon: Terminal },
    { id: 'js-sdk', label: 'JavaScript SDK', icon: Code2 },
    { id: 'web-component', label: 'Web Component', icon: Globe },
    { id: 'react', label: 'React', icon: Layers },
    { id: 'vue', label: 'Vue 3', icon: Layers },
    { id: 'wordpress', label: 'WordPress', icon: Wrench },
    { id: 'server', label: 'Server Validation', icon: Server },
    { id: 'policy', label: 'Policy Reference', icon: Sliders },
    { id: 'privacy', label: 'Privacy Architecture', icon: Lock },
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mb-8">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-cyan-600 dark:text-cyan-400">
          Developer Portal
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl dark:text-white">
          Documentation & API Reference
        </h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav
            aria-label="Documentation sections"
            className="sticky top-20 flex flex-wrap gap-1 lg:flex-col"
          >
            {sections.map((s) => {
              const Icon = s.icon;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSection(s.id)}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition ${
                    section === s.id
                      ? 'bg-cyan-500/15 text-cyan-800 ring-1 ring-cyan-500/30 dark:text-cyan-200'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/[0.06]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {s.label}
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="space-y-6 lg:col-span-9">
          {section === 'install' && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold dark:text-white">Installation</h2>
              <p className="text-slate-600 dark:text-slate-300">
                Every adapter reuses <code>@universal-password-engine/core</code> with zero external
                network requests.
              </p>
              <CodeBlock
                language="bash"
                code={`# JavaScript SDK (browser & Node)
npm install universal-password-engine

# Framework-independent Web Component
npm install @universal-password-engine/web-component

# React hook & component
npm install @universal-password-engine/react

# Vue 3 composable & component
npm install @universal-password-engine/vue`}
              />
            </div>
          )}

          {section === 'js-sdk' && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold dark:text-white">JavaScript SDK</h2>
              <CodeBlock
                language="ts"
                code={`import { attachToInput } from 'universal-password-engine';

const instance = attachToInput('#signup-password', {
  policy: {
    preset: 'SMART',
    minLength: 12,
    customBannedWords: ['acme'],
  },
  preventSubmit: true,
  onEvaluate(result) {
    // result NEVER contains the raw password
    return result.valid;
  },
});

// Clean up on unmount
instance.destroy();`}
              />
            </div>
          )}

          {section === 'web-component' && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold dark:text-white">Web Component</h2>
              <CodeBlock
                language="html"
                code={`<script src="./dist/index.global.js"></script>
<form method="post" action="/register">
  <upe-password-field
    name="password"
    label="Create password"
    preset="SMART"
    min-length="12"
    nonce="YOUR_CSP_NONCE"
    required
  ></upe-password-field>
  <button type="submit">Create Account</button>
</form>`}
              />
            </div>
          )}

          {section === 'react' && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold dark:text-white">React Integration</h2>
              <CodeBlock
                language="tsx"
                code={`import { useState } from 'react';
import { PasswordField } from '@universal-password-engine/react';

export function SignupPassword() {
  const [password, setPassword] = useState('');
  return (
    <PasswordField
      value={password}
      onChange={setPassword}
      policy={{ preset: 'STANDARD', minLength: 12 }}
      label="Account password"
    />
  );
}`}
              />
            </div>
          )}

          {section === 'vue' && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold dark:text-white">Vue 3 Integration</h2>
              <CodeBlock
                language="vue"
                code={`<script setup lang="ts">
import { ref } from 'vue';
import { UpePasswordField } from '@universal-password-engine/vue';
const password = ref('');
</script>
<template>
  <UpePasswordField v-model="password" policy="SMART" label="Account password" />
</template>`}
              />
            </div>
          )}

          {section === 'wordpress' && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold dark:text-white">WordPress Plugin</h2>
              <p className="text-slate-600 dark:text-slate-300">
                Upload <code>universal-password-engine.zip</code> via WordPress Admin → Plugins →
                Add New → Upload Plugin. Assets are bundled locally with conditional loading — zero
                CDN or API calls.
              </p>
              <CodeBlock
                language="text"
                code={`[universal_password_field label="Create password" preset="SMART" min_length="12"]`}
              />
            </div>
          )}

          {section === 'server' && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold dark:text-white">Server-Side Policy Validation</h2>
              <p className="text-slate-600 dark:text-slate-300">
                Run this pure library helper strictly inside <strong>your own backend</strong>{' '}
                before hashing with Argon2id, scrypt, or bcrypt.
              </p>
              <CodeBlock
                language="ts"
                code={`import {
  createServerPolicyValidator,
  sanitizeEvaluationForLog,
} from '@universal-password-engine/core';

const validator = createServerPolicyValidator({ preset: 'SMART', minLength: 12 });
const check = validator.validate(rawPassword, { userInputs: [emailLocalPart] });

if (!check.accepted) {
  const safeLog = sanitizeEvaluationForLog(check.evaluation);
  return { status: check.status, error: check.errorMessage, safeLog };
}
// Hash immediately with Argon2id / scrypt and discard plaintext.`}
              />
            </div>
          )}

          {section === 'policy' && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold dark:text-white">Policy Configuration Reference</h2>
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-white/[0.04] dark:text-slate-400">
                    <tr>
                      <th className="px-4 py-3">Preset</th>
                      <th className="px-4 py-3">Mode</th>
                      <th className="px-4 py-3">Min Length</th>
                      <th className="px-4 py-3">Char Rules</th>
                      <th className="px-4 py-3">Min Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                    <tr>
                      <td className="px-4 py-3 font-mono font-semibold text-cyan-700 dark:text-cyan-300">BASIC</td>
                      <td className="px-4 py-3">strict</td>
                      <td className="px-4 py-3">8</td>
                      <td className="px-4 py-3">None forced</td>
                      <td className="px-4 py-3">2 (Fair)</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-mono font-semibold text-cyan-700 dark:text-cyan-300">STANDARD</td>
                      <td className="px-4 py-3">strict</td>
                      <td className="px-4 py-3">10</td>
                      <td className="px-4 py-3">Upper, lower, number</td>
                      <td className="px-4 py-3">2 (Fair)</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-mono font-semibold text-cyan-700 dark:text-cyan-300">ADVANCED</td>
                      <td className="px-4 py-3">strict</td>
                      <td className="px-4 py-3">14</td>
                      <td className="px-4 py-3">Upper, lower, number, special</td>
                      <td className="px-4 py-3">3 (Strong)</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-mono font-semibold text-violet-700 dark:text-violet-300">SMART</td>
                      <td className="px-4 py-3">smart</td>
                      <td className="px-4 py-3">12</td>
                      <td className="px-4 py-3">Passphrase / length first</td>
                      <td className="px-4 py-3">3 (Strong)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {section === 'privacy' && (
            <div className="space-y-4">
              <h2 className="text-2xl font-bold dark:text-white">Privacy Architecture</h2>
              <p className="text-slate-600 dark:text-slate-300">
                <code>@universal-password-engine/core</code> enforces ESLint bans on{' '}
                <code>fetch</code>, <code>XMLHttpRequest</code>, <code>WebSocket</code>,{' '}
                <code>EventSource</code>, <code>navigator.sendBeacon</code>,{' '}
                <code>localStorage</code>, <code>sessionStorage</code>, <code>indexedDB</code>,{' '}
                <code>document.cookie</code>, and <code>console.*</code>.
              </p>
              <p className="text-slate-600 dark:text-slate-300">
                Every call to <code>evaluatePassword()</code> strips raw matched tokens and clears
                transient <code>userInputs</code> hints from <code>@zxcvbn-ts/core</code> v4
                immediately after execution.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function AboutPage({ onNavigate }: { onNavigate: (p: Page) => void }) {
  return (
    <section className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6">
      <div className="space-y-3">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-cyan-600 dark:text-cyan-400">
          Mission & Transparency
        </p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl dark:text-white">
          Security Principles & Open Source
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-300">
          We check your password. We never receive your password.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#080e1f]/60">
          <h2 className="text-base font-semibold dark:text-white">Project Mission</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Deliver one auditable, privacy-first password evaluation core that any website can
            integrate consistently across HTML, Web Components, React, Vue, and WordPress.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#080e1f]/60">
          <h2 className="text-base font-semibold dark:text-white">Open-Source License</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Original source code is MIT licensed. Local pattern estimation uses the MIT-licensed{' '}
            <code>@zxcvbn-ts</code> ecosystem with zero telemetry dependencies.
          </p>
        </div>
      </div>

      <div className="space-y-3 rounded-2xl border border-amber-500/30 bg-amber-500/[0.08] p-6">
        <h2 className="text-base font-semibold text-amber-800 dark:text-amber-200">
          Honest Security Limitations
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-amber-900/90 dark:text-amber-100/90">
          <li>No software is “unhackable.” Defense in depth and regular audits are essential.</li>
          <li>UPE cannot protect against compromised host websites or malicious browser extensions.</li>
          <li>Strength tiers are qualitative guidance, not scientifically exact percentages.</li>
          <li>Always validate policies server-side and hash passwords with Argon2id, scrypt, or bcrypt.</li>
        </ul>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => onNavigate('demo')}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-110"
        >
          Open Playground
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
        <a
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 dark:border-white/15 dark:text-white dark:hover:bg-white/10"
        >
          View Repository
        </a>
      </div>
    </section>
  );
}
