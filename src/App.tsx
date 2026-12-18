import React, { useEffect, useMemo, useState } from 'react';
import Header from './components/Header';
import NewsTicker from './components/NewsTicker';
import GulfMap from './components/GulfMap';
import EventsFeed from './components/EventsFeed';
import DeveloperIndex from './components/DeveloperIndex';
import TrackingOverview from './components/TrackingOverview';
import rawEvents from './data/events.json';
import rawDevelopers from './data/developers.json';
import rawProjects from './data/projects.json';
import { getSpotlightEvent, sortEventsByImpact } from './utils/impactScore';
import type {
  CountryCode,
  DeveloperProfile,
  Locale,
  MonitorEvent,
  ProjectRecord,
} from './types/monitor';

const EVENTS = rawEvents as MonitorEvent[];
const DEVELOPERS = rawDevelopers as DeveloperProfile[];
const PROJECTS = rawProjects as ProjectRecord[];

export const App: React.FC = () => {
  const [locale, setLocale] = useState<Locale>('ar');
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<'ALL' | CountryCode>('ALL');
  const [selectedEvent, setSelectedEvent] = useState<MonitorEvent | null>(null);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
  }, [locale]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const byRegion =
      regionFilter === 'ALL'
        ? EVENTS
        : EVENTS.filter((e) => e.country === regionFilter);

    const byQuery = q
      ? byRegion.filter(
          (e) =>
            e.project.toLowerCase().includes(q) ||
            e.projectEn.toLowerCase().includes(q) ||
            e.developer.toLowerCase().includes(q) ||
            e.developerEn.toLowerCase().includes(q) ||
            e.city.toLowerCase().includes(q) ||
            e.cityEn.toLowerCase().includes(q)
        )
      : byRegion;

    return sortEventsByImpact(byQuery);
  }, [regionFilter, searchQuery]);

  const filteredDevelopers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DEVELOPERS.filter((d) => {
      const regionOk = regionFilter === 'ALL' || d.country === regionFilter;
      const queryOk =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.nameEn.toLowerCase().includes(q) ||
        d.city.toLowerCase().includes(q) ||
        d.cityEn.toLowerCase().includes(q);
      return regionOk && queryOk;
    });
  }, [regionFilter, searchQuery]);

  const filteredProjects = useMemo(() => {
    return regionFilter === 'ALL'
      ? PROJECTS
      : PROJECTS.filter((p) => p.country === regionFilter);
  }, [regionFilter]);

  const spotlightEvent = useMemo(
    () => getSpotlightEvent(filteredEvents),
    [filteredEvents]
  );

  const activeEvent =
    selectedEvent && filteredEvents.some((e) => e.id === selectedEvent.id)
      ? selectedEvent
      : spotlightEvent;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header
        locale={locale}
        onToggleLocale={() => setLocale((prev) => (prev === 'ar' ? 'en' : 'ar'))}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        regionFilter={regionFilter}
        onRegionChange={setRegionFilter}
      />

      <NewsTicker
        events={filteredEvents}
        locale={locale}
        onSelectEvent={setSelectedEvent}
      />

      <main className="rem-main" style={{ flex: 1 }}>
        <div className="rem-grid">
          <div>
            <GulfMap
              events={filteredEvents}
              spotlightEvent={spotlightEvent}
              selectedEvent={activeEvent}
              locale={locale}
              onSelectEvent={setSelectedEvent}
            />
            <TrackingOverview
              projects={filteredProjects}
              developers={filteredDevelopers}
              locale={locale}
            />
          </div>

          <EventsFeed
            events={filteredEvents}
            selectedEventId={activeEvent?.id ?? null}
            locale={locale}
            onSelectEvent={setSelectedEvent}
          />

          <DeveloperIndex developers={filteredDevelopers} locale={locale} />
        </div>
      </main>
    </div>
  );
};

export default App;
