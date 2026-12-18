import React from 'react';

export interface BrandLogoProps {
  variant?: 'main' | 'icon';
  className?: string;
}

/**
 * BrandLogo — Isolated & Dimension-Locked Component
 * Strictly governed by `.site-brand-logo` in `src/styles/tokens.css`
 * (40px desktop, 32px mobile, width: auto, flex-shrink: 0).
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'main',
  className = '',
}) => {
  const src = variant === 'icon' ? '/brand/logo-icon.svg' : '/brand/logo-main.svg';

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        flexShrink: 0,
        flexGrow: 0,
        lineHeight: 0,
        userSelect: 'none',
      }}
    >
      <img
        src={src}
        alt="Real Estate Monitor"
        draggable={false}
        className={`site-brand-logo ${className}`.trim()}
      />
    </span>
  );
};

export default BrandLogo;
