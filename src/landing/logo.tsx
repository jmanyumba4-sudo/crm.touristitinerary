import React from 'react';

interface SuperTouristLogoProps {
  height?: number;
  variant?: 'light' | 'dark';
}

export const SuperTravelLogo: React.FC<SuperTouristLogoProps> = ({
  height = 42,
  variant = 'light',
}) => {
  return (
    <div
      className={`inline-flex items-center rounded-xl transition ${
        variant === 'dark' ? 'bg-white px-3 py-1.5 shadow-sm' : ''
      }`}
    >
      <img
        src="/images/super-tourist-place-logo.png"
        alt="Super Tourist Place — Discover More. Travel Better."
        width={126}
        height={42}
        style={{ height: `${height}px`, width: 'auto' }}
        decoding="async"
        className="object-contain"
      />
    </div>
  );
};
