import { useState } from 'react';
import { BookOpen, Check, Copy, Lock, ShieldCheck } from 'lucide-react';
import { POLICY_PRESETS } from '@universal-password-engine/core';

const DOC_TOPICS = [
  {
    id: 'quickstart',
    title: 'Quick Start',
    body: 'Install the SDK or framework adapter, choose a preset (BASIC, STANDARD, ADVANCED, or SMART), and evaluate passwords locally in browser memory.',
    snippet: `npm install universal-password-engine\n\nimport { createPasswordEngine } from 'universal-password-engine';\nconst engine = createPasswordEngine('SMART');\nconst result = engine.evaluate(candidatePassword);`,
  },
  {
    id: 'presets',
    title: 'Policy Presets',
    body: 'All presets are normalized and frozen internally to prevent accidental mutation.',
    snippet: JSON.stringify(POLICY_PRESETS, null, 2),
  },
  {
    id: 'web-component',
    title: 'Web Component',
    body: 'Framework-independent <upe-password-field> with Shadow DOM, delegatesFocus, ElementInternals form participation, CSS custom properties, and CSP nonce support.',
    snippet: `<upe-password-field name="password" preset="SMART" min-length="12" required></upe-password-field>`,
  },
  {
    id: 'server',
    title: 'Server-Side Validation',
    body: 'Always enforce policies on your own backend before hashing with Argon2id, scrypt, or bcrypt. UPE never hosts an API or receives passwords.',
    snippet: `import { createServerPolicyValidator, sanitizeEvaluationForLog } from '@universal-password-engine/core';\n\nconst validator = createServerPolicyValidator('SMART');\nconst check = validator.validate(rawPassword);\nif (!check.accepted) return sanitizeEvaluationForLog(check.evaluation);`,
  },
  {
    id: 'wordpress',
    title: 'WordPress Plugin',
    body: 'Ships bundled offline JS and CSS inside plugins/wordpress/assets/ with conditional enqueuing and zero external CDN/API calls.',
    snippet: `[universal_password_field label="Choose password" preset="SMART" min_length="12"]`,
  },
  {
    id: 'privacy',
    title: 'Privacy & Security',
    body: 'Zero network calls, zero storage writes, zero console logs, stripped match tokens, and automatic zxcvbn userInputs cache clearing.',
    snippet: `result.privacy // { evaluatedLocally: true, transmitted: false, stored: false }`,
  },
];

export function DocsApp() {
  const [activeId, setActiveId] = useState('quickstart');
  const [copied, setCopied] = useState(false);
  const active = DOC_TOPICS.find((t) => t.id === activeId) ?? DOC_TOPICS[0]!;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(active.snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#03060d] text-slate-100">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute left-1/2 top-[-14rem] h-[30rem] w-[54rem] -translate-x-1/2 rounded-full bg-cyan-500/12 blur-[120px]" />
      </div>
      <header className="sticky top-0 z-20 border-b border-white/[0.08] bg-[#03060d]/85 px-6 py-4 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/10 text-cyan-300">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-sm font-bold text-white">Universal Password Engine Docs</h1>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-cyan-400">
                Developer Reference · v1.0.0-rc.1
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            <Lock className="h-3 w-3" aria-hidden="true" />
            Zero-network core
          </span>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-10 md:grid-cols-12">
        <nav aria-label="Documentation navigation" className="space-y-1 md:col-span-3">
          {DOC_TOPICS.map((topic) => (
            <button
              key={topic.id}
              type="button"
              onClick={() => setActiveId(topic.id)}
              className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition ${
                activeId === topic.id
                  ? 'bg-cyan-500/15 text-cyan-200 ring-1 ring-cyan-400/30'
                  : 'text-slate-400 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
              {topic.title}
            </button>
          ))}
        </nav>

        <article className="space-y-5 md:col-span-9">
          <h2 className="text-3xl font-bold tracking-tight text-white">{active.title}</h2>
          <p className="leading-relaxed text-slate-300">{active.body}</p>
          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#050914]">
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-white/[0.03] px-4 py-2 text-xs text-slate-400">
              <span className="font-mono uppercase">Reference</span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-2.5 py-1 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <pre className="overflow-x-auto p-4 text-xs leading-relaxed text-cyan-100 sm:text-sm">
              <code>{active.snippet}</code>
            </pre>
          </div>
        </article>
      </div>
    </div>
  );
}
