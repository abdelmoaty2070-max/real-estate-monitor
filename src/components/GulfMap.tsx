import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ChevronDown, ChevronUp, Crosshair, ExternalLink, Map as MapIcon } from 'lucide-react';
import type { Locale, MonitorEvent } from '../types/monitor';

export interface GulfMapProps {
  events: MonitorEvent[];
  spotlightEvent: MonitorEvent | null;
  selectedEvent: MonitorEvent | null;
  locale: Locale;
  onSelectEvent: (event: MonitorEvent) => void;
}

const GULF_CENTER: [number, number] = [23.8, 47.6];
const GULF_ZOOM = 5;

function createCrimsonPin(isActive: boolean, score: number): L.DivIcon {
  const size = isActive ? 34 : 26;
  const ring = isActive ? '0 0 0 6px rgba(185, 28, 28, 0.24)' : '0 2px 6px rgba(17, 24, 39, 0.25)';

  return L.divIcon({
    className: 'rem-leaflet-pin',
    html: `<div style="
      width:${size}px;
      height:${size}px;
      border-radius:999px;
      background:${isActive ? '#B91C1C' : '#991B1B'};
      border:2.5px solid #FFFFFF;
      color:#FFFFFF;
      font-size:${isActive ? '11px' : '10px'};
      font-weight:700;
      display:flex;
      align-items:center;
      justify-content:center;
      box-shadow:${ring};
      transition:transform 0.2s ease;
    ">${score}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

export const GulfMap: React.FC<GulfMapProps> = ({
  events,
  spotlightEvent,
  selectedEvent,
  locale,
  onSelectEvent,
}) => {
  const isAr = locale === 'ar';
  const [calloutExpanded, setCalloutExpanded] = useState(true);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  const activeEvent = selectedEvent ?? spotlightEvent;

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: GULF_CENTER,
      zoom: GULF_ZOOM,
      zoomControl: true,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
      attribution: '&copy; Esri, OpenStreetMap contributors',
      maxZoom: 16,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Render crimson pins whenever events or activeEvent change
  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;

    layer.clearLayers();

    events.forEach((evt) => {
      const isActive = activeEvent?.id === evt.id;
      const marker = L.marker([evt.lat, evt.lng], {
        icon: createCrimsonPin(isActive, evt.impactScore),
      });

      marker.on('click', () => {
        onSelectEvent(evt);
      });

      marker.addTo(layer);
    });
  }, [events, activeEvent, onSelectEvent]);

  // Auto flyTo active / spotlight event
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !activeEvent) return;

    map.flyTo([activeEvent.lat, activeEvent.lng], 11, {
      duration: 1.3,
      easeLinearity: 0.25,
    });
  }, [activeEvent]);

  const handleFullGulfView = () => {
    mapInstanceRef.current?.flyTo(GULF_CENTER, GULF_ZOOM, { duration: 1.1 });
  };

  const handleFocusSpotlight = () => {
    if (!spotlightEvent) return;
    onSelectEvent(spotlightEvent);
    mapInstanceRef.current?.flyTo([spotlightEvent.lat, spotlightEvent.lng], 11, {
      duration: 1.2,
    });
  };

  return (
    <section className="rem-card" aria-label={isAr ? 'خريطة الخليج التفاعلية' : 'Interactive Gulf Map'}>
      <div className="rem-card-header">
        <div>
          <h2 className="rem-card-title">
            <MapIcon size={16} color="var(--color-primary)" />
            <span>{isAr ? 'خريطة المراقبة — الخليج (الإمارات والسعودية)' : 'Gulf Construction Map (UAE & KSA)'}</span>
          </h2>
          <div className="rem-card-subtitle">
            {isAr
              ? 'تتحرك تلقائياً نحو الحدث الأعلى تأثيراً (Impact Score)'
              : 'Auto-focuses on the highest Impact Score event'}
          </div>
        </div>

        <div className="rem-map-controls">
          <button type="button" className="rem-btn-secondary" onClick={handleFullGulfView}>
            <MapIcon size={14} />
            <span>{isAr ? 'عرض الخليج بالكامل' : 'Full Gulf View'}</span>
          </button>
          <button type="button" className="rem-btn-primary" onClick={handleFocusSpotlight}>
            <Crosshair size={14} />
            <span>{isAr ? 'التركيز على أبرز خبر' : 'Focus Top Event'}</span>
          </button>
        </div>
      </div>

      <div className="rem-map-shell">
        <div ref={mapContainerRef} style={{ height: '100%', width: '100%' }} />

        {activeEvent && (
          <div className={`rem-map-callout ${calloutExpanded ? '' : 'collapsed'}`}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: calloutExpanded ? 6 : 0 }}>
              <span className="rem-badge rem-badge-delay" style={{ fontVariantNumeric: 'tabular-nums' }}>
                <span dir="ltr">{activeEvent.impactScore}/100</span>
                <span>{isAr ? 'قوة الأثر' : 'Impact'}</span>
              </span>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: '0.73rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                  {isAr ? activeEvent.city : activeEvent.cityEn} ({activeEvent.country})
                </span>
                <button
                  type="button"
                  onClick={() => setCalloutExpanded((prev) => !prev)}
                  aria-label={calloutExpanded ? (isAr ? 'طي البطاقة' : 'Collapse card') : (isAr ? 'عرض التفاصيل' : 'Expand card')}
                  style={{
                    background: 'var(--bg-muted)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 6,
                    width: 24,
                    height: 24,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    color: 'var(--text-primary)',
                    padding: 0,
                  }}
                >
                  {calloutExpanded ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
                </button>
              </div>
            </div>

            {calloutExpanded && (
              <>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 3 }}>
                  {isAr ? activeEvent.project : activeEvent.projectEn}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--color-primary)', fontWeight: 600, marginBottom: 6 }}>
                  {isAr ? activeEvent.developer : activeEvent.developerEn}
                </div>
                <p style={{ margin: '0 0 8px 0', fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                  {isAr ? activeEvent.summary : activeEvent.summaryEn}
                </p>

                <a
                  href={activeEvent.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    fontSize: '0.74rem',
                    fontWeight: 600,
                    color: 'var(--color-primary)',
                  }}
                >
                  <span>{isAr ? `المصدر: ${activeEvent.sourceName}` : `Source: ${activeEvent.sourceName}`}</span>
                  <ExternalLink size={12} />
                </a>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default GulfMap;
