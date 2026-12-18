import React from 'react';
import { Globe, Search } from 'lucide-react';
import BrandLogo from './BrandLogo';
import type { CountryCode, Locale } from '../types/monitor';

export interface HeaderProps {
  locale: Locale;
  onToggleLocale: () => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  regionFilter: 'ALL' | CountryCode;
  onRegionChange: (region: 'ALL' | CountryCode) => void;
}

export const Header: React.FC<HeaderProps> = ({
  locale,
  onToggleLocale,
  searchQuery,
  onSearchChange,
  regionFilter,
  onRegionChange,
}) => {
  const isAr = locale === 'ar';

  return (
    <header className="rem-header">
      <div className="rem-header-inner">
        <BrandLogo variant="main" />

        <div className="rem-header-controls">
          <div className="rem-search-wrap">
            <Search
              size={15}
              style={{
                position: 'absolute',
                insetInlineStart: 10,
                color: 'rgba(255,255,255,0.8)',
                pointerEvents: 'none',
              }}
            />
            <input
              type="search"
              className="rem-search-input"
              style={{ paddingInlineStart: 32 }}
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={
                isAr
                  ? 'ابحث عن مطور، مشروع، أو مدينة...'
                  : 'Search developer, project, or city...'
              }
              aria-label={isAr ? 'بحث سريع' : 'Quick search'}
            />
          </div>

          <div role="group" aria-label={isAr ? 'تصفية المنطقة' : 'Region filter'} style={{ display: 'flex', gap: 4 }}>
            {(['ALL', 'UAE', 'KSA'] as const).map((region) => (
              <button
                key={region}
                type="button"
                className={`rem-header-btn ${regionFilter === region ? 'active' : ''}`}
                onClick={() => onRegionChange(region)}
              >
                {region === 'ALL'
                  ? isAr
                    ? 'الإمارات والسعودية'
                    : 'UAE & KSA'
                  : region === 'UAE'
                    ? isAr
                      ? 'الإمارات'
                      : 'UAE'
                    : isAr
                      ? 'السعودية'
                      : 'KSA'}
              </button>
            ))}
          </div>

          <div className="rem-live-status" title={isAr ? 'حالة الاتصال بالمرصد' : 'Monitor Status'}>
            <span className="rem-pulse-dot" />
            <span>{isAr ? 'المرصد متصل' : 'Monitor Live'}</span>
          </div>

          <button
            type="button"
            className="rem-header-btn"
            onClick={onToggleLocale}
            title={isAr ? 'Switch to English' : 'التبديل للعربية'}
          >
            <Globe size={14} />
            <span>{isAr ? 'EN' : 'عربي'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
