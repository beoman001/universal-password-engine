import { Cpu, Lock, ShieldCheck, SlidersHorizontal, WifiOff } from 'lucide-react';

export function UpeLogo({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="upe-hex-grad" x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="55%" stopColor="#0ea5e9" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
        <linearGradient id="upe-inner-fill" x1="8" y1="6" x2="32" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#082f49" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0.95" />
        </linearGradient>
      </defs>
      <path
        d="M20 2.5L35.2 11.25V28.75L20 37.5L4.8 28.75V11.25L20 2.5Z"
        fill="url(#upe-inner-fill)"
        stroke="url(#upe-hex-grad)"
        strokeWidth="2"
      />
      <rect
        x="14"
        y="18.5"
        width="12"
        height="9.5"
        rx="2.5"
        stroke="#67e8f9"
        strokeWidth="1.8"
        fill="rgba(34,211,238,0.12)"
      />
      <path
        d="M16.5 18.5V15.5C16.5 13.567 18.067 12 20 12C21.933 12 23.5 13.567 23.5 15.5V18.5"
        stroke="#a78bfa"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="20" cy="23.2" r="1.4" fill="#22d3ee" />
    </svg>
  );
}

/**
 * Animated local-only architecture diagram illustrating zero network egress.
 */
export function EnginePipelineDiagram() {
  const nodes = [
    {
      icon: Lock,
      title: 'Browser Input',
      meta: 'Transient RAM only',
      accent: 'from-cyan-500/20 to-sky-500/10 border-cyan-400/30 text-cyan-300',
    },
    {
      icon: SlidersHorizontal,
      title: 'Policy Engine',
      meta: 'Length, rules & Smart Mode',
      accent: 'from-sky-500/20 to-indigo-500/10 border-sky-400/30 text-sky-300',
    },
    {
      icon: Cpu,
      title: 'Local Estimator',
      meta: '@zxcvbn-ts v4 offline',
      accent: 'from-indigo-500/20 to-violet-500/10 border-violet-400/30 text-violet-300',
    },
    {
      icon: ShieldCheck,
      title: 'Sanitized Result',
      meta: 'Zero password tokens',
      accent: 'from-emerald-500/20 to-cyan-500/10 border-emerald-400/30 text-emerald-300',
    },
  ];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white/90 p-5 sm:p-7 dark:border-white/[0.08] dark:bg-[#080e1f]/80 upe-glass">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-600 dark:text-cyan-400">
            Zero-Network Execution Pipeline
          </p>
          <h3 className="mt-1 text-base font-semibold text-slate-900 dark:text-white">
            How every password stays strictly inside the browser
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
          0 outbound requests
        </span>
      </div>

      <div className="relative grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {nodes.map((node, index) => {
          const Icon = node.icon;
          return (
            <div key={node.title} className="relative flex flex-col">
              <div
                className={`relative z-10 flex h-full flex-col justify-between rounded-xl border bg-gradient-to-br p-4 transition-transform duration-200 hover:-translate-y-0.5 ${node.accent} border-slate-200 bg-slate-50 dark:border-white/10`}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-current/25 bg-white/60 dark:bg-black/30">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[10px] opacity-70">0{index + 1}</span>
                </div>
                <div className="mt-4">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {node.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">{node.meta}</p>
                </div>
              </div>
              {index < nodes.length - 1 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-3 top-1/2 hidden h-[2px] w-3 -translate-y-1/2 overflow-hidden bg-slate-300 lg:block dark:bg-cyan-500/20"
                >
                  <span className="upe-flow-dot block h-full w-2 bg-gradient-to-r from-cyan-400 to-violet-400" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Animated boundary bar */}
      <div className="mt-5 flex items-center gap-3 rounded-xl border border-dashed border-cyan-500/30 bg-cyan-500/[0.05] px-4 py-2.5 text-xs text-slate-700 dark:text-slate-300">
        <span className="relative h-2 w-12 shrink-0 overflow-hidden rounded-full bg-cyan-500/20" aria-hidden="true">
          <span className="upe-flow-dot-delay block h-full w-5 rounded-full bg-gradient-to-r from-cyan-400 to-violet-400" />
        </span>
        <span>
          Raw password strings and zxcvbn matched tokens are stripped inside{' '}
          <code className="text-cyan-700 dark:text-cyan-300">@universal-password-engine/core</code>{' '}
          before returning any result object.
        </span>
      </div>
    </div>
  );
}
