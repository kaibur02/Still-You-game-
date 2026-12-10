import { useCallback, useEffect, useRef, useState } from 'react';
import { SCENE_VISUALS } from '../story/assets';
import { computeCameraTransform } from '../story/camera';
import { CLUE_HOTSPOTS } from '../story/clues';
import type { ExploreNode, FlashbackCue, SceneId } from '../story/types';
import { AmbientCanvas } from './AmbientCanvas';

interface SceneStageProps {
  scene: SceneId;
  exploreNode: ExploreNode | null;
  focusClueId: string | null;
  canExitFocus: boolean;
  discoveredClues: string[];
  activeFlashback: FlashbackCue | null;
  paused: boolean;
  visualFilter?: 'dawn' | 'crimson_dusk' | 'bleached_white';
  onInspectClue: (clueId: string) => void;
  onExitClueFocus: () => void;
}

export function SceneStage({
  scene,
  exploreNode,
  focusClueId,
  canExitFocus,
  discoveredClues,
  activeFlashback,
  paused,
  visualFilter,
  onInspectClue,
  onExitClueFocus,
}: SceneStageProps) {
  const [failedScenes, setFailedScenes] = useState<Record<string, boolean>>({});
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cameraLayerRef = useRef<HTMLDivElement | null>(null);
  const mouseRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const reducedMotionRef = useRef(false);

  const visual = SCENE_VISUALS[scene];
  const focusClue = focusClueId ? CLUE_HOTSPOTS[focusClueId] ?? null : null;

  useEffect(() => {
    reducedMotionRef.current = Boolean(
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );
  }, []);

  const applyCameraTransform = useCallback(
    (mx: number, my: number, isTransitioningFocus: boolean) => {
      const layer = cameraLayerRef.current;
      if (!layer) return;

      const focusTarget = focusClue
        ? { xPercent: focusClue.xPercent, yPercent: focusClue.yPercent }
        : null;

      const effectiveMx = reducedMotionRef.current ? 0 : mx;
      const effectiveMy = reducedMotionRef.current ? 0 : my;

      const { scale, translateXPercent, translateYPercent } = computeCameraTransform(
        effectiveMx,
        effectiveMy,
        focusTarget
      );

      layer.style.transition = reducedMotionRef.current
        ? 'none'
        : isTransitioningFocus
        ? 'transform 680ms cubic-bezier(0.16, 1, 0.3, 1)'
        : 'transform 360ms cubic-bezier(0.16, 1, 0.3, 1)';
      layer.style.transform = `translate3d(${translateXPercent.toFixed(3)}%, ${translateYPercent.toFixed(3)}%, 0) scale(${scale.toFixed(3)})`;
    },
    [focusClue]
  );

  // Smoothly zoom into focused clue or smoothly return to room framing whenever focusClue or scene changes
  useEffect(() => {
    applyCameraTransform(mouseRef.current.x, mouseRef.current.y, true);
  }, [applyCameraTransform, scene, focusClueId]);

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (paused || event.pointerType === 'touch') return;
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const normX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const normY = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      mouseRef.current = { x: normX, y: normY };
      applyCameraTransform(normX, normY, false);
    },
    [paused, applyCameraTransform]
  );

  const handlePointerLeave = useCallback(() => {
    mouseRef.current = { x: 0, y: 0 };
    applyCameraTransform(0, 0, true);
  }, [applyCameraTransform]);

  const filterClass =
    visualFilter === 'crimson_dusk'
      ? 'sepia-[0.18] contrast-[1.08] brightness-[0.86]'
      : visualFilter === 'bleached_white'
      ? 'brightness-[1.12] contrast-[0.9] saturate-[0.35]'
      : '';

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex w-full flex-none items-center justify-center overflow-hidden bg-[#0C0B0C] aspect-video md:h-full md:flex-1 md:aspect-auto"
      data-testid="scene-stage"
      data-zoomed={focusClue ? 'true' : 'false'}
    >
      {/* 16:9 aligned stage frame */}
      <div className="relative aspect-video w-full max-h-full max-w-[177.78vh] overflow-hidden">
        {/* Camera pan + clue zoom layer (mutated via ref for silky 60fps pointer tracking with zero React re-renders) */}
        <div
          ref={cameraLayerRef}
          data-testid="camera-layer"
          className="relative h-full w-full will-change-transform"
          style={{
            transform: 'translate3d(0%, 0%, 0) scale(1.08)',
            transformOrigin: '50% 50%',
          }}
        >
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

          {/* Subtle Unlabeled Exploration Hotspots inside the camera space so they pan & zoom locked onto drawn objects */}
          {exploreNode && !focusClue && (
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
                    className="group absolute flex min-h-[56px] min-w-[56px] -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C22]"
                  >
                    {/* Whisper-subtle atmospheric glint until hovered */}
                    <span className="relative flex h-6 w-6 items-center justify-center">
                      {!visited && (
                        <span
                          aria-hidden="true"
                          className="animate-ink-ring absolute inset-0 rounded-full border border-[#B91C22]/55 opacity-55 transition-opacity duration-200 group-hover:opacity-100"
                        />
                      )}
                      <span
                        aria-hidden="true"
                        className={`block rounded-full transition-all duration-200 ${
                          visited
                            ? 'h-2 w-2 border border-[#F6F3EE]/70 bg-[#0C0B0C]/60 opacity-45 group-hover:scale-125 group-hover:opacity-95'
                            : 'h-2.5 w-2.5 border border-[#F6F3EE]/85 bg-[#B91C22]/85 opacity-55 shadow-[0_0_8px_rgba(185,28,34,0.45)] group-hover:scale-125 group-hover:opacity-100'
                        }`}
                      />
                    </span>

                    {/* Label stays completely hidden until hover or keyboard focus */}
                    <span
                      className="pointer-events-none mt-1.5 translate-y-1 whitespace-nowrap border border-[#F6F3EE]/20 bg-[#0C0B0C]/92 px-2.5 py-0.5 font-body text-[12px] tracking-wide text-[#F6F3EE] opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100"
                    >
                      {clue.shortTitle}
                      {visited ? ' · examined' : ''}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Atmospheric paper grain + focus-aware vignette */}
        <div
          aria-hidden="true"
          className="paper-grain pointer-events-none absolute inset-0 opacity-60"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          style={{
            background: focusClue
              ? 'radial-gradient(circle at 50% 42%, transparent 26%, rgba(12, 11, 12, 0.72) 100%)'
              : scene === 'memory_red'
              ? 'radial-gradient(circle at center, transparent 42%, rgba(12, 11, 12, 0.72) 100%)'
              : 'radial-gradient(circle at center, transparent 58%, rgba(12, 11, 12, 0.34) 100%)',
          }}
        />

        {/* Isolated Canvas2D atmospheric particles */}
        <AmbientCanvas mode={visual.ambientParticles} paused={paused} />

        {/* Subtle zoomed-object exit button when inspecting a clue */}
        {focusClue && canExitFocus && (
          <div className="pointer-events-auto absolute right-4 top-4 z-20 md:right-6 md:top-20">
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onExitClueFocus();
              }}
              className="flex min-h-[42px] items-center gap-2 border border-[#F6F3EE]/25 bg-[#0C0B0C]/88 px-3.5 py-1.5 font-mono-meta text-[12px] tracking-wide text-[#F6F3EE] transition-colors duration-150 hover:border-[#B91C22] hover:text-[#F6F3EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C22]"
            >
              <span aria-hidden="true">←</span>
              <span>Step back</span>
            </button>
          </div>
        )}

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
      </div>
    </div>
  );
}
