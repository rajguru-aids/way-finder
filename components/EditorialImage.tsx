'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Compass } from 'lucide-react';

interface EditorialImageProps {
  src: string;
  alt: string;
  aspectClass?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  hoverScale?: boolean;
}

export function EditorialImage({
  src,
  alt,
  aspectClass = 'aspect-[4/3]',
  sizes = '(max-width: 768px) 100vw, 50vw',
  priority = false,
  className = '',
  hoverScale = false,
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#E8E1D4] ${aspectClass} ${className}`}
    >
      {failed ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#E8E1D4] px-6 text-center text-[#193D32]">
          <Compass className="h-6 w-6 opacity-50 mb-3" strokeWidth={1.25} />
          <p className="font-serif text-[16px] text-[#252824]">{alt}</p>
        </div>
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`object-cover object-center ${
            hoverScale
              ? 'transition-transform duration-700 ease-out group-hover:scale-[1.03]'
              : ''
          }`}
        />
      )}
    </div>
  );
}
