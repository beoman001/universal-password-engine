import { useState, type ReactNode } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  usePasswordEvaluation,
  type EvaluationResult,
  type PasswordPolicy,
  type PolicyPresetName,
} from '@universal-password-engine/react';

interface PasswordCheckerProps {
  policy: PasswordPolicy | PolicyPresetName;
  compact?: boolean;
  onResultChange?: (result: EvaluationResult) => void;
}

const TIER_STYLES: Record<
  EvaluationResult['strengthLabel'],
  { bar: string; glow: string; badge: string }
> = {
  'very-weak': {
    bar: 'bg-gradient-to-r from-rose-600 to-rose-500',
    glow: 'shadow-[0_0_12px_rgba(244,63,94,0.45)]',
    badge:
      'border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300',
  },
  weak: {
    bar: 'bg-gradient-to-r from-orange-500 to-amber-500',
    glow: 'shadow-[0_0_12px_rgba(249,115,22,0.4)]',
    badge:
      'border-orange-500/35 bg-orange-500/10 text-orange-700 dark:text-orange-300',
  },
  fair: {
    bar: 'bg-gradient-to-r from-amber-400 to-yellow-400',
    glow: 'shadow-[0_0_12px_rgba(251,191,36,0.38)]',
    badge:
      'border-amber-500/35 bg-amber-500/10 text-amber-800 dark:text-amber-300',
  },
  strong: {
    bar: 'bg-gradient-to-r from-cyan-500 to-sky-400',
    glow: 'shadow-[0_0_12px_rgba(34,211,238,0.45)]',
    badge:
      'border-cyan-500/35 bg-cyan-500/10 text-cyan-800 dark:text-cyan-300',
  },
  'very-strong': {
    bar: 'bg-gradient-to-r from-emerald-500 via-cyan-400 to-violet-400',
    glow: 'shadow-[0_0_14px_rgba(16,185,129,0.45)]',
    badge:
      'border-emerald-500/35 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300',
  },
};

export function PasswordChecker({ policy, compact = false, onResultChange }: PasswordCheckerProps) {
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);

  const { result } = usePasswordEvaluation(password, {
    policy,
    onEvaluate: onResultChange,
  });

  const tier = TIER_STYLES[result.strengthLabel];
  const inputId = compact ? 'hero-password-input' : 'playground-password-input';
  const metaId = compact ? 'hero-strength-meta' : 'playground-strength-meta';

  return (
    <form
      method="post"
      onSubmit={(e) => e.preventDefault()}
      autoComplete="off"
      className="space-y-4"
    >
      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor={inputId}
            className="text-sm font-semibold text-slate-900 dark:text-slate-100"
          >
            Evaluate a password locally
          </label>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-800 dark:text-cyan-300">
            <Lock className="h-3 w-3" aria-hidden="true" />
            Local RAM only · Never transmitted
          </span>
        </div>

        <div className="group relative flex items-center">
          <input
            id={inputId}
            type={visible ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Try password123 or a 4-word passphrase…"
            autoComplete="off"
            spellCheck={false}
            aria-describedby={metaId}
            aria-invalid={result.empty ? undefined : !result.valid}
            data-private="true"
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3.5 pr-28 text-base text-slate-950 placeholder:text-slate-400 transition focus:border-cyan-500 focus:outline-none focus:ring-4 focus:ring-cyan-500/15 dark:border-white/15 dark:bg-[#050a16] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-cyan-400 dark:focus:ring-cyan-400/20"
          />
          <div className="absolute right-2 flex items-center gap-1">
            {password.length > 0 && (
              <button
                type="button"
                onClick={() => setPassword('')}
                className="rounded-lg px-2 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={() => setVisible((v) => !v)}
              aria-label={visible ? 'Hide password' : 'Show password'}
              aria-pressed={visible}
              className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-cyan-400 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-cyan-300"
            >
              {visible ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Qualitative Strength Meter */}
      <div id={metaId} className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-900 dark:text-white">
              {result.empty ? 'Waiting for input' : result.strengthTitle}
            </span>
            {!result.empty && (
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${tier.badge}`}
              >
                {result.valid ? (
                  <>
                    <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                    Policy passed
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                    Needs improvement
                  </>
                )}
              </span>
            )}
            {result.passphrase.isPassphrase && (
              <span className="inline-flex items-center gap-1 rounded-full border border-violet-500/35 bg-violet-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-violet-700 dark:text-violet-300">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Passphrase ({result.passphrase.wordCount} words)
              </span>
            )}
          </div>
          {!result.empty && (
            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
              {result.length} chars · est. offline crack: {result.crackTimeDisplay}
            </span>
          )}
        </div>

        <div className="grid grid-cols-5 gap-1.5" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((idx) => {
            const active = idx < result.meterLevel;
            return (
              <div
                key={idx}
                className={`h-2 rounded-full transition-all duration-300 ${
                  active ? `${tier.bar} ${tier.glow}` : 'bg-slate-200 dark:bg-white/[0.08]'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Screen-reader live announcement */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {result.empty
          ? ''
          : `Password strength ${result.strengthTitle}. ${
              result.valid ? 'Meets policy requirements.' : 'Does not yet meet policy requirements.'
            }`}
      </div>

      {/* Feedback */}
      {!result.empty && (result.feedback.warning || result.feedback.suggestions.length > 0) && (
        <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-3.5 text-sm dark:border-white/10 dark:bg-white/[0.03]">
          {result.feedback.warning && (
            <p className="mb-1.5 font-semibold text-rose-700 dark:text-rose-300">
              {result.feedback.warning}
            </p>
          )}
          {result.feedback.suggestions.length > 0 && (
            <ul className="list-disc space-y-1 pl-5 text-slate-600 dark:text-slate-300">
              {result.feedback.suggestions.map((suggestion) => (
                <li key={suggestion}>{suggestion}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Requirements matrix */}
      <ul
        aria-label="Password requirements"
        className="grid gap-2 text-xs sm:grid-cols-2 sm:text-[13px]"
      >
        {result.rules.map((rule) => (
          <li
            key={rule.id}
            className={`flex items-start gap-2 rounded-lg border px-3 py-2 transition-colors ${
              rule.passed
                ? 'border-emerald-500/30 bg-emerald-500/[0.07] text-emerald-900 dark:text-emerald-200'
                : rule.required
                  ? 'border-slate-200 bg-white text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.02] dark:text-slate-400'
                  : 'border-dashed border-slate-300 bg-white text-slate-500 dark:border-white/10 dark:bg-transparent dark:text-slate-400'
            }`}
          >
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center font-bold"
            >
              {rule.passed ? (
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <span className="text-[11px] leading-none">{rule.required ? '✗' : '•'}</span>
              )}
            </span>
            <span className="leading-snug">
              <span className="sr-only">
                {rule.passed ? 'Met: ' : rule.required ? 'Required: ' : 'Recommended: '}
              </span>
              {rule.label}
            </span>
          </li>
        ))}
      </ul>
    </form>
  );
}

function highlightLine(line: string, language: string): ReactNode {
  if (language === 'bash' || language === 'text') {
    if (line.trim().startsWith('#')) {
      return <span className="text-slate-500">{line}</span>;
    }
    return <span className="text-cyan-200">{line}</span>;
  }
  const commentIdx = line.indexOf('//');
  const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
  const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';

  const tokens = codePart.split(
    /(\b(?:import|from|export|const|let|function|return|if|new|async|await|true|false|null|void)\b|'[^']*'|"[^"]*"|`[^`]*`|\b\d+\b)/g
  );

  return (
    <>
      {tokens.map((tok, i) => {
        if (/^(import|from|export|const|let|function|return|if|new|async|await|true|false|null|void)$/.test(tok)) {
          return (
            <span key={i} className="text-violet-300">
              {tok}
            </span>
          );
        }
        if (/^['"`].*['"`]$/.test(tok)) {
          return (
            <span key={i} className="text-emerald-300">
              {tok}
            </span>
          );
        }
        if (/^\d+$/.test(tok)) {
          return (
            <span key={i} className="text-cyan-300">
              {tok}
            </span>
          );
        }
        return <span key={i}>{tok}</span>;
      })}
      {commentPart && <span className="text-slate-500">{commentPart}</span>}
    </>
  );
}

export function CodeBlock({ code, language = 'ts' }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#050914] text-slate-100 shadow-lg">
      <div className="flex items-center justify-between border-b border-white/[0.08] bg-white/[0.03] px-4 py-2 text-xs text-slate-400">
        <span className="inline-flex items-center gap-2 font-mono uppercase tracking-wider">
          <span className="h-2 w-2 rounded-full bg-cyan-400/70" aria-hidden="true" />
          {language}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-2.5 py-1 text-slate-300 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-cyan-400"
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
      <pre className="overflow-x-auto p-4 text-xs leading-relaxed sm:text-sm">
        <code>
          {code.split('\n').map((line, idx) => (
            <div key={idx}>{highlightLine(line, language) || ' '}</div>
          ))}
        </code>
      </pre>
    </div>
  );
}
