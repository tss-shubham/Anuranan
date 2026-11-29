import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';

interface Props {
  src: string;
  alt: string;
  /** Text shown if the image file is missing, e.g. "Vol 6 · Issue 01" */
  label: string;
  className?: string;
  priority?: boolean;
}

/** A cover image that degrades to a tidy placeholder instead of a broken-image icon. */
export function CoverImage({ src, alt, label, className = '', priority = false }: Props) {
  const [failed, setFailed] = useState(false);

  useEffect(() => setFailed(false), [src]);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-navy to-teal p-3 text-center text-white ${className}`}
      >
        <BookOpen className="h-8 w-8 opacity-80" aria-hidden="true" />
        <span className="text-xs font-semibold">{label}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={`object-cover object-top ${className}`}
    />
  );
}
