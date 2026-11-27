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
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M24 4L42 12V24C42 34.4 34.2 41.8 24 45C13.8 41.8 6 34.4 6 24V12L24 4Z"
          className="fill-sky-600/12 stroke-sky-600 dark:fill-sky-400/15 dark:stroke-sky-400"
          strokeWidth="2"
        />
        <path
          d="M11 19.5L24 24.5L37 19.5L32.5 27.5L24 25L15.5 27.5L11 19.5Z"
          className="fill-sky-600 dark:fill-sky-400"
        />
      </svg>
    );
  }

  return (
    <img
      src={OFFICIAL_ASSETS.aquilaLogo}
      alt="LIYCEUM | IX Aquila Emblem"
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      style={{ width: size, height: size }}
      className={`object-contain shrink-0 rounded-md ${className}`}
    />
  );
};
