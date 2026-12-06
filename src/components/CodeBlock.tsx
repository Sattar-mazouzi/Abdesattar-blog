import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { tokenClassName, tokenizeCodeLine } from '../utils/syntaxHighlight';

interface CodeBlockProps {
  language: string;
  code: string;
}

export function CodeBlock({ language, code }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = code;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const lines = code.split('\n');

  return (
    <div className="my-7 overflow-hidden rounded-xl border border-slate-800 bg-[#0F172A] dark:border-slate-800 dark:bg-[#070A12]">
      <div className="flex items-center justify-between border-b border-slate-800/90 bg-slate-900/80 px-4 py-2.5 dark:bg-[#0D1322]">
        <span className="font-mono-code text-xs font-medium text-slate-400">
          {language || 'text'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? 'Code copied to clipboard' : 'Copy code to clipboard'}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-700/80 bg-slate-800/70 px-2.5 py-1 text-xs font-medium text-slate-200 transition-colors duration-150 hover:border-slate-600 hover:bg-slate-700/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              <span className="text-emerald-300">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>Copy Code</span>
            </>
          )}
        </button>
      </div>

      <div className="overflow-x-auto p-4 sm:p-5">
        <pre className="font-mono-code text-[13.5px] leading-relaxed text-slate-100">
          <code>
            {lines.map((line, lineIdx) => {
              const tokens = tokenizeCodeLine(line, language);
              return (
                <div key={lineIdx} className="min-h-[1.5em]">
                  {tokens.length === 0 ? (
                    '\n'
                  ) : (
                    tokens.map((tok, tokIdx) => (
                      <span key={tokIdx} className={tokenClassName(tok.kind)}>
                        {tok.value}
                      </span>
                    ))
                  )}
                </div>
              );
            })}
          </code>
        </pre>
      </div>
    </div>
  );
}
