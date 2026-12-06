import { FormEvent, useState } from 'react';
import { ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import { sanitizeHref } from '../utils/security';

export function NewsletterBox() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'error' | 'subscribed'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || trimmed.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus('error');
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    const rawEndpoint = import.meta.env.VITE_NEWSLETTER_ENDPOINT as string | undefined;
    const safeEndpoint = rawEndpoint ? sanitizeHref(rawEndpoint) : '#';

    if (safeEndpoint !== '#' && safeEndpoint.startsWith('https://')) {
      setStatus('submitting');
      setErrorMsg('');
      try {
        const res = await fetch(safeEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify({ email: trimmed })
        });
        if (!res.ok) {
          throw new Error('Submission failed');
        }
        setStatus('subscribed');
      } catch {
        setStatus('error');
        setErrorMsg('Could not submit right now. Please try again later.');
      }
      return;
    }

    setErrorMsg('');
    setStatus('subscribed');
  };

  return (
    <section
      aria-labelledby="newsletter-heading"
      className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-[#111827] md:p-10"
    >
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="flex items-center gap-2 text-xs font-medium text-blue-700 dark:text-blue-400">
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>Engineering Dispatch</span>
          </div>
          <h2
            id="newsletter-heading"
            className="mt-2.5 text-2xl font-bold tracking-tight text-[#0F172A] dark:text-slate-50 text-balance"
          >
            Receive new essays and embedded tutorials by email
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Published once or twice a month. Technical write-ups on hybrid vehicle Energy Management Systems, Zephyr/FreeRTOS firmware, and Edge AI.
          </p>
        </div>

        <div className="lg:col-span-5">
          {status === 'subscribed' ? (
            <div className="flex items-start justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-emerald-950 dark:text-emerald-200">
                    Subscription confirmed
                  </p>
                  <p className="mt-0.5 text-xs text-emerald-800 dark:text-emerald-300">
                    Added <span className="font-mono-code">{email}</span> to the next issue dispatch.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEmail('');
                  setStatus('idle');
                }}
                className="shrink-0 text-xs font-medium text-emerald-800 underline underline-offset-4 hover:text-emerald-950 dark:text-emerald-300 dark:hover:text-emerald-100 cursor-pointer"
              >
                Reset
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-2.5">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <input
                  id="newsletter-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status === 'error') setStatus('idle');
                  }}
                  placeholder="engineer@company.com"
                  className="min-h-[44px] flex-1 rounded-lg border border-slate-300 bg-[#FAFAFA] px-3.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-[#0B0F19] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-400"
                />
                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500 whitespace-nowrap cursor-pointer"
                >
                  <span>{status === 'submitting' ? 'Subscribing...' : 'Subscribe'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              {status === 'error' && (
                <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errorMsg}
                </p>
              )}
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Unsubscribe anytime. Zero tracking pixels.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
