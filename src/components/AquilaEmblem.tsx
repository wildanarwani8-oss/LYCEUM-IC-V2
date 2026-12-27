import React, { useState } from 'react';
import { OFFICIAL_ASSETS } from '../types/studio';

interface AquilaEmblemProps {
  size?: number;
  className?: string;
}

export const AquilaEmblem: React.FC<AquilaEmblemProps> = ({ size = 28, className = '' }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label="Logo resmi LYCEUM | IX tidak tersedia"
        className={`flex shrink-0 items-center justify-center rounded-md border border-[#c8a24b]/45 bg-[#0b172a] px-1 text-center text-[8px] font-semibold uppercase tracking-[0.12em] leading-tight text-[#e5c97b] ${className}`}
        style={{ width: size, height: size }}
      >
        <span>LYCEUM<br />| IX</span>
      </div>
    );
  }

  return (
    <img
      src={OFFICIAL_ASSETS.aquilaLogo}
      alt="Official LYCEUM | IX logo"
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      style={{ width: size, height: size }}
      className={`object-contain shrink-0 rounded-md ${className}`}
    />
  );
};
