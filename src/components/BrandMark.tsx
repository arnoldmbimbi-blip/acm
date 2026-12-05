import React, { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

export function BrandMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="44" height="44" rx="10" fill="#6E1320" />
      <rect
        x="4"
        y="4"
        width="36"
        height="36"
        rx="7"
        stroke="#D9BFC3"
        strokeOpacity="0.35"
        strokeWidth="1"
      />
      <path
        d="M12.5 31L22 12L31.5 31M16.2 24.8H27.8"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="22" cy="18.2" r="2" fill="#D9BFC3" />
    </svg>
  );
}

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'eager' | 'lazy';
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  loading = 'lazy',
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#2A0B12] via-[#4A0C16] to-[#6E1320] text-white p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageIcon className="w-8 h-8 text-[#D9BFC3] mb-2 opacity-80" />
        <span className="text-xs font-medium text-[#F4ECEE] line-clamp-2 max-w-[20ch]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
