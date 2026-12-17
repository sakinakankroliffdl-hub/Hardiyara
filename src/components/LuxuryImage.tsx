import { useState } from 'react';
import { Gift } from 'lucide-react';

interface LuxuryImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function LuxuryImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
}: LuxuryImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`bg-gradient-to-br from-[#FFFFFF] via-[#FDF6F0] to-[#ECC8AE]/55 flex flex-col items-center justify-center p-6 text-center text-[#0A0A0A] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Gift className="w-7 h-7 stroke-[1.25] mb-2 text-[#C7765E]" />
        <span className="font-serif text-sm tracking-wide text-[#0A0A0A]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}
