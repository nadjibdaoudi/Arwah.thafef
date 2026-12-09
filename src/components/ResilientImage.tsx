import { useState, type CSSProperties } from 'react';
import { Layers } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
  loading?: 'lazy' | 'eager';
  draggable?: boolean;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  style,
  loading = 'eager',
  draggable = false,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        style={style}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#16181D] via-[#101216] to-[#0C0C0C] border border-[#D7E2EA]/15 text-[#D7E2EA]/60 p-4 text-center ${className}`}
      >
        <Layers className="w-6 h-6 opacity-60" aria-hidden="true" />
        <span className="text-xs uppercase tracking-wider font-medium line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      draggable={draggable}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      style={style}
      className={className}
    />
  );
}
