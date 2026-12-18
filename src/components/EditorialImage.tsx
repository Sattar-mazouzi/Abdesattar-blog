import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface EditorialImageProps {
  src?: string;
  alt: string;
  title?: string;
  gradientClass?: string;
  className?: string;
  imgClassName?: string;
  fit?: 'cover' | 'contain';
}

export function EditorialImage({
  src,
  alt,
  title,
  gradientClass = 'from-slate-800 via-slate-900 to-zinc-950',
  className = '',
  imgClassName = '',
  fit = 'cover'
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`relative flex flex-col items-start justify-end overflow-hidden bg-gradient-to-br ${gradientClass} p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.35) 1px, transparent 0)',
            backgroundSize: '20px 20px'
          }}
        />
        <BookOpen className="relative mb-2 h-5 w-5 text-slate-300" aria-hidden="true" />
        {title && (
          <p className="relative line-clamp-2 font-editorial text-base font-medium text-slate-100">
            {title}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-slate-100 dark:bg-slate-900 ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={
          fit === 'contain'
            ? `mx-auto max-h-[560px] w-full object-contain ${imgClassName}`
            : `h-full w-full object-cover ${imgClassName}`
        }
      />
    </div>
  );
}
