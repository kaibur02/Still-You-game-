import { useState } from 'react';
import { SCENE_VISUALS } from '../story/assets';
import { CLUE_HOTSPOTS } from '../story/clues';
import type { ExploreNode, FlashbackCue, SceneId } from '../story/types';
import { AmbientCanvas } from './AmbientCanvas';

interface SceneStageProps {
  scene: SceneId;
  exploreNode: ExploreNode | null;
  discoveredClues: string[];
  activeFlashback: FlashbackCue | null;
  paused: boolean;
  visualFilter?: 'dawn' | 'crimson_dusk' | 'bleached_white';
  onInspectClue: (clueId: string) => void;
}

export function SceneStage({
  scene,
  exploreNode,
  discoveredClues,
  activeFlashback,
  paused,
  visualFilter,
  onInspectClue,
}: SceneStageProps) {
  const [failedScenes, setFailedScenes] = useState<Record<string, boolean>>({});
  const visual = SCENE_VISUALS[scene];

  const filterClass =
    visualFilter === 'crimson_dusk'
      ? 'sepia-[0.18] contrast-[1.08] brightness-[0.86]'
      : visualFilter === 'bleached_white'
      ? 'brightness-[1.12] contrast-[0.9] saturate-[0.35]'
      : '';

  return (
    <div
      className="relative flex w-full flex-none items-center justify-center overflow-hidden bg-[#0C0B0C] aspect-video md:h-full md:flex-1 md:aspect-auto"
      data-testid="scene-stage"
    >
      {/* 16:9 aligned stage container so hotspot coordinates stay exact on both desktop & mobile */}
      <div className="relative aspect-video w-full max-h-full max-w-[177.78vh] overflow-hidden">
        {!failedScenes[scene] ? (
          <img
            key={visual.imageUrl}
            src={visual.imageUrl}
            alt={visual.alt}
            referrerPolicy="no-referrer"
            onError={() => setFailedScenes((prev) => ({ ...prev, [scene]: true }))}
            className={`h-full w-full object-cover transition-opacity duration-500 ${filterClass}`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#171517] text-[#F6F3EE]/60 font-display text-2xl italic">
            {visual.alt}
          </div>
        )}

        {/* Atmospheric paper grain + subtle charcoal vignette */}
        <div
          aria-hidden="true"
          className="paper-grain pointer-events-none absolute inset-0 opacity-60"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              scene === 'memory_red'
                ? 'radial-gradient(circle at center, transparent 42%, rgba(12, 11, 12, 0.72) 100%)'
                : 'radial-gradient(circle at center, transparent 58%, rgba(12, 11, 12, 0.32) 100%)',
          }}
        />

        {/* Isolated Canvas2D atmospheric particles */}
        <AmbientCanvas mode={visual.ambientParticles} paused={paused} />

        {/* Blurry Flashback Memory Bleed Overlay */}
        {activeFlashback && (
          <div
            key={activeFlashback.id}
            aria-live="polite"
            data-testid="flashback-overlay"
            className="animate-flashback pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-8 text-center"
            style={{
              background:
                activeFlashback.intensity === 'shattering'
                  ? 'radial-gradient(circle at center, rgba(185, 28, 34, 0.42) 0%, rgba(12, 11, 12, 0.84) 78%)'
                  : 'radial-gradient(circle at center, rgba(246, 243, 238, 0.48) 0%, rgba(185, 28, 34, 0.24) 55%, rgba(12, 11, 12, 0.65) 100%)',
            }}
          >
            <p className="max-w-xl font-display text-2xl italic tracking-wide text-[#F6F3EE] sm:text-3xl md:text-4xl drop-shadow-[0_2px_14px_rgba(12,11,12,0.9)]">
              {activeFlashback.whisper}
            </p>
            {activeFlashback.subwhisper && (
              <p className="mt-3 font-mono-meta text-xs tracking-widest text-[#F6F3EE]/85 drop-shadow-[0_1px_8px_rgba(12,11,12,0.9)]">
                {activeFlashback.subwhisper}
              </p>
            )}
          </div>
        )}

        {/* Interactive Exploration Hotspots */}
        {exploreNode && (
          <div className="absolute inset-0 z-10" role="group" aria-label="Room clues to inspect">
            {exploreNode.hotspotIds.map((clueId) => {
              const clue = CLUE_HOTSPOTS[clueId];
              if (!clue) return null;
              const visited = discoveredClues.includes(clueId);

              return (
                <button
                  key={clue.id}
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onInspectClue(clue.id);
                  }}
                  aria-label={`Inspect ${clue.label}${visited ? ' (examined)' : ''}`}
                  style={{
                    left: `${clue.xPercent}%`,
                    top: `${clue.yPercent}%`,
                  }}
                  className="group absolute flex min-h-[48px] min-w-[48px] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C22]"
                >
                  {/* Hand-drawn crimson/ink inspection reticle */}
                  <span className="relative flex h-10 w-10 items-center justify-center">
                    {!visited && (
                      <span
                        aria-hidden="true"
                        className="animate-ink-ring absolute inset-0 rounded-full border border-[#B91C22]"
                      />
                    )}
                    <svg
                      viewBox="0 0 36 36"
                      className="h-9 w-9 transition-transform duration-150 group-hover:scale-110"
                      aria-hidden="true"
                    >
                      <circle
                        cx="18"
                        cy="18"
                        r="14"
                        fill={visited ? 'rgba(12, 11, 12, 0.72)' : 'rgba(246, 243, 238, 0.92)'}
                        stroke={visited ? '#F6F3EE' : '#B91C22'}
                        strokeWidth="1.6"
                      />
                      {visited ? (
                        <path
                          d="M12.5 18.5l3.6 3.5 7.4-7.8"
                          fill="none"
                          stroke="#F6F3EE"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      ) : (
                        <circle cx="18" cy="18" r="3.5" fill="#B91C22" />
                      )}
                    </svg>
                  </span>

                  {/* Crisp world-matched label underneath */}
                  <span
                    className={`mt-1 whitespace-nowrap px-2.5 py-0.5 font-body text-xs tracking-wide transition-colors duration-150 ${
                      visited
                        ? 'bg-[#0C0B0C]/82 text-[#F6F3EE]/80'
                        : 'bg-[#0C0B0C]/92 text-[#F6F3EE] group-hover:bg-[#B91C22]'
                    }`}
                  >
                    {clue.shortTitle}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
