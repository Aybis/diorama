import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Globe2, X } from 'lucide-react';
import {
  CONTINENT_LABELS,
  CONTINENT_ORDER,
  ContinentId,
  SceneDefinition,
  SceneId,
} from '../engine/types';

interface ScenesGalleryProps {
  scenes: SceneDefinition[];
  activeSceneId: SceneId;
  onSelectScene: (id: SceneId) => void;
  onClose: () => void;
}

const FallbackEmblem: React.FC = () => (
  <svg viewBox="0 0 180 90" width="100%" height="90" style={{ display: 'block' }}>
    <rect x="0" y="68" width="180" height="22" fill="#b7a78a" />
    <rect x="35" y="24" width="110" height="44" fill="#e5d7bd" stroke="#33281f" strokeWidth="1.4" />
    <polygon points="30,24 90,8 150,24" fill="#a86344" stroke="#33281f" strokeWidth="1.3" />
    <rect x="52" y="34" width="76" height="26" fill="#f5ecd8" stroke="#33281f" strokeWidth="1.1" />
  </svg>
);

export const ScenesGallery: React.FC<ScenesGalleryProps> = ({
  scenes,
  activeSceneId,
  onSelectScene,
  onClose,
}) => {
  const [selectedContinent, setSelectedContinent] = useState<'all' | ContinentId>('all');

  const continentCounts = useMemo(() => {
    const counts: Partial<Record<ContinentId, number>> = {};
    for (const sc of scenes) {
      counts[sc.continent] = (counts[sc.continent] ?? 0) + 1;
    }
    return counts;
  }, [scenes]);

  const availableContinents = useMemo(
    () => CONTINENT_ORDER.filter((c) => (continentCounts[c] ?? 0) > 0),
    [continentCounts]
  );

  // Group filtered scenes hierarchically: Continent -> Country -> Diorama[]
  const groupedTree = useMemo(() => {
    const visibleContinents =
      selectedContinent === 'all'
        ? availableContinents
        : availableContinents.filter((c) => c === selectedContinent);

    return visibleContinents.map((continent) => {
      const inContinent = scenes.filter((s) => s.continent === continent);
      const countriesMap = new Map<string, SceneDefinition[]>();
      for (const sc of inContinent) {
        const list = countriesMap.get(sc.country) ?? [];
        list.push(sc);
        countriesMap.set(sc.country, list);
      }
      const countries = Array.from(countriesMap.entries()).map(([country, items]) => ({
        country,
        items,
      }));
      return {
        continent,
        label: CONTINENT_LABELS[continent],
        countries,
      };
    });
  }, [scenes, availableContinents, selectedContinent]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(38, 30, 23, 0.45)',
        backdropFilter: 'blur(6px)',
        zIndex: 60,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
      onClick={onClose}
    >
      <div
        className="parchment-card animate-in"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 'min(980px, 100%)',
          maxHeight: '90vh',
          overflowY: 'auto',
          padding: '24px 28px',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            borderBottom: '1.5px solid var(--border-ink)',
            paddingBottom: 14,
            marginBottom: 16,
          }}
        >
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 11.5,
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                color: 'var(--accent-amber)',
                marginBottom: 4,
              }}
            >
              <BookOpen size={14} />
              <span>Illustrated Cross-Section Diorama · World Atlas</span>
            </div>
            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 34,
                fontWeight: 700,
                lineHeight: 1.05,
                color: 'var(--ink)',
              }}
            >
              Diorama
            </h1>
            <p
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 16,
                color: 'var(--ink-muted)',
                marginTop: 4,
              }}
            >
              Explore how architecture, engineering, and living systems work from the inside—browse by Continent → Country → Diorama.
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              padding: 6,
              borderRadius: 8,
              color: 'var(--ink-muted)',
            }}
            title="Close gallery"
          >
            <X size={20} />
          </button>
        </div>

        {/* Continent Filter Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            flexWrap: 'wrap',
            marginBottom: 18,
          }}
        >
          <button
            className={`btn-parchment ${selectedContinent === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedContinent('all')}
            style={{ padding: '5px 11px', fontSize: 12.5 }}
          >
            <Globe2 size={13} />
            <span>All World ({scenes.length})</span>
          </button>

          {availableContinents.map((c) => (
            <button
              key={c}
              className={`btn-parchment ${selectedContinent === c ? 'active' : ''}`}
              onClick={() => setSelectedContinent(c)}
              style={{ padding: '5px 11px', fontSize: 12.5 }}
            >
              <span>{CONTINENT_LABELS[c]}</span>
              <span style={{ opacity: 0.72, fontSize: 11 }}>({continentCounts[c]})</span>
            </button>
          ))}
        </div>

        {/* Hierarchical Tree: Continent -> Country -> Diorama */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          {groupedTree.map((group) => (
            <section key={group.continent}>
              {selectedContinent === 'all' && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    marginBottom: 10,
                    paddingBottom: 4,
                    borderBottom: '1px solid var(--border-ink)',
                  }}
                >
                  <h2
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 22,
                      fontWeight: 700,
                      color: 'var(--ink)',
                    }}
                  >
                    {group.label}
                  </h2>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {group.countries.map(({ country, items }) => (
                  <div key={country}>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        letterSpacing: '0.1em',
                        textTransform: 'uppercase',
                        color: 'var(--ink-muted)',
                        marginBottom: 8,
                      }}
                    >
                      {group.label} → {country}
                    </div>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                        gap: 14,
                      }}
                    >
                      {items.map((sc) => {
                        const isActive = sc.id === activeSceneId;
                        return (
                          <button
                            key={sc.id}
                            onClick={() => {
                              onSelectScene(sc.id);
                              onClose();
                            }}
                            style={{
                              textAlign: 'left',
                              padding: 14,
                              borderRadius: 10,
                              border: isActive
                                ? '2px solid var(--accent-dark)'
                                : '1.5px solid var(--border-ink)',
                              background: isActive
                                ? 'rgba(56, 44, 35, 0.06)'
                                : 'rgba(255, 252, 245, 0.74)',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 10,
                              transition:
                                'transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.transform = 'translateY(-2px)';
                              e.currentTarget.style.boxShadow = 'var(--shadow-soft)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.transform = 'translateY(0)';
                              e.currentTarget.style.boxShadow = 'none';
                            }}
                          >
                            <div
                              style={{
                                borderRadius: 7,
                                overflow: 'hidden',
                                background: `linear-gradient(180deg, ${sc.palette[0]} 0%, #f4ecdc 100%)`,
                                border: '1px solid var(--border-ink)',
                              }}
                            >
                              {sc.emblemSvg ? (
                                <div dangerouslySetInnerHTML={{ __html: sc.emblemSvg }} />
                              ) : (
                                <FallbackEmblem />
                              )}
                            </div>

                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                              <div
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  fontSize: 10.5,
                                  fontWeight: 600,
                                  textTransform: 'uppercase',
                                  letterSpacing: '0.07em',
                                  color: 'var(--accent-amber)',
                                }}
                              >
                                <span>{sc.era}</span>
                                {isActive && (
                                  <span
                                    style={{
                                      background: 'var(--accent-dark)',
                                      color: '#fbf7ee',
                                      padding: '2px 7px',
                                      borderRadius: 99,
                                      fontSize: 9.5,
                                    }}
                                  >
                                    Open
                                  </span>
                                )}
                              </div>

                              <div
                                style={{
                                  fontFamily: 'var(--font-display)',
                                  fontSize: 21,
                                  fontWeight: 700,
                                  color: 'var(--ink)',
                                  marginTop: 2,
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  gap: 8,
                                }}
                              >
                                <span>{sc.title}</span>
                                <ArrowRight size={15} color="var(--ink-muted)" />
                              </div>

                              <p
                                style={{
                                  fontFamily: 'var(--font-serif)',
                                  fontSize: 14,
                                  lineHeight: 1.38,
                                  color: 'var(--ink-muted)',
                                  marginTop: 4,
                                  flex: 1,
                                }}
                              >
                                {sc.tagline}
                              </p>

                              {sc.categories && sc.categories.length > 0 && (
                                <div
                                  style={{
                                    display: 'flex',
                                    gap: 6,
                                    flexWrap: 'wrap',
                                    marginTop: 9,
                                  }}
                                >
                                  {sc.categories.map((cat) => (
                                    <span
                                      key={cat}
                                      style={{
                                        fontSize: 10.5,
                                        fontWeight: 500,
                                        color: 'var(--ink-muted)',
                                        background: 'rgba(51, 40, 31, 0.06)',
                                        border: '1px solid var(--border-ink)',
                                        borderRadius: 99,
                                        padding: '2px 8px',
                                      }}
                                    >
                                      {cat}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};
