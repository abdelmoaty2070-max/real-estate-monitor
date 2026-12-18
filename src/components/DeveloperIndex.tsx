import React from 'react';
import { ShieldCheck, Video } from 'lucide-react';
import type { DeveloperProfile, Locale } from '../types/monitor';

export interface DeveloperIndexProps {
  developers: DeveloperProfile[];
  locale: Locale;
}

export const DeveloperIndex: React.FC<DeveloperIndexProps> = ({
  developers,
  locale,
}) => {
  const isAr = locale === 'ar';
  const sorted = [...developers].sort((a, b) => b.complianceScore - a.complianceScore);

  return (
    <section className="rem-card" aria-label={isAr ? 'مؤشر التزام المطورين' : 'Developer Reliability Index'}>
      <div className="rem-card-header">
        <div>
          <h2 className="rem-card-title">
            <ShieldCheck size={16} color="var(--color-primary)" />
            <span>{isAr ? 'مؤشر التزام المطورين' : 'Developer Reliability Index'}</span>
          </h2>
          <div className="rem-card-subtitle">
            {isAr ? 'الترتيب حسب الالتزام بالجدول الزمني والتسليم' : 'Ranked by schedule compliance & delivery'}
          </div>
        </div>
      </div>

      <div className="rem-dev-list">
        {sorted.map((dev, index) => (
          <div key={dev.id} className="rem-dev-item">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 6,
                    background: index < 3 ? 'var(--color-primary-soft)' : 'var(--bg-muted)',
                    color: index < 3 ? 'var(--color-primary)' : 'var(--text-secondary)',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {index + 1}
                </span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>
                    {isAr ? dev.name : dev.nameEn}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                    {isAr ? `${dev.city} • ${dev.activeProjects} مشروع` : `${dev.cityEn} • ${dev.activeProjects} projects`}
                  </div>
                </div>
              </div>

              <div style={{ textAlign: 'end', flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
                <div
                  dir="ltr"
                  style={{
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    color: 'var(--text-primary)',
                    fontVariantNumeric: 'tabular-nums',
                    lineHeight: 1.2,
                  }}
                >
                  {dev.complianceScore}%
                </div>
                <div
                  style={{
                    fontSize: '0.7rem',
                    color: 'var(--text-secondary)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    whiteSpace: 'nowrap',
                  }}
                >
                  <span>{isAr ? 'تسليم في الموعد' : 'On-time'}</span>
                  <span dir="ltr" style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>
                    {dev.onTimeRate}%
                  </span>
                </div>
              </div>
            </div>

            <div className="rem-progress-track" style={{ marginTop: 4 }}>
              <div
                className="rem-progress-fill"
                style={{
                  width: `${dev.complianceScore}%`,
                  background:
                    dev.complianceScore >= 85
                      ? 'var(--status-ontrack)'
                      : dev.complianceScore >= 78
                        ? 'var(--status-milestone)'
                        : 'var(--status-delay)',
                }}
              />
            </div>

            {dev.liveVerified && (
              <div style={{ marginTop: 2 }}>
                <span className="rem-badge rem-badge-live">
                  <span className="rem-pulse-dot-crimson" />
                  <Video size={11} />
                  <span>{isAr ? 'بث حي موثق Live Verified' : 'Live Verified'}</span>
                </span>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export default DeveloperIndex;
