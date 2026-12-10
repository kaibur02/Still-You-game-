import { useState } from 'react';
import { SCENE_VISUALS } from '../story/assets';
import type { ArchiveState, GameState } from '../story/types';
import { ALL_CLUE_IDS } from '../story/clues';
import { ALL_ENDING_IDS } from '../story/script';
import { AmbientCanvas } from './AmbientCanvas';

interface TitleScreenProps {
  savedGame: GameState | null;
  archive: ArchiveState;
  muted: boolean;
  onStartNew: () => void;
  onContinue: () => void;
  onOpenArchive: () => void;
  onToggleMute: () => void;
}

export function TitleScreen({
  savedGame,
  archive,
  muted,
  onStartNew,
  onContinue,
  onOpenArchive,
  onToggleMute,
}: TitleScreenProps) {
  const [imgError, setImgError] = useState(false);
  const visual = SCENE_VISUALS.title;

  return (
    <main
      className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#F6F3EE] text-[#0C0B0C]"
      aria-label="still, you — Title Screen"
    >
      {/* Full-viewport illustrated key art */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {!imgError ? (
          <img
            src={visual.imageUrl}
            alt={visual.alt}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-[72%_center] md:object-center"
          />
        ) : (
          <div className="h-full w-full bg-[#F6F3EE]" />
        )}

        {/* Measured subtle left-edge paper scrim so ink typography stays crisp on narrow screens */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#F6F3EE]/92 via-[#F6F3EE]/60 to-transparent md:from-[#F6F3EE]/40 md:via-transparent md:to-transparent"
        />
        <div
          aria-hidden="true"
          className="paper-grain absolute inset-0 opacity-70"
        />
        <AmbientCanvas mode="mist" paused={false} />
      </div>

      {/* Top-right quiet sound toggle */}
      <div className="relative z-10 flex w-full items-center justify-end p-5 md:p-8">
        <button
          type="button"
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleMute();
          }}
          aria-label={muted ? 'Unmute ambient sound' : 'Mute ambient sound'}
          className="flex h-11 w-11 items-center justify-center border border-[#0C0B0C]/20 bg-[#F6F3EE]/85 text-[#0C0B0C] transition-colors duration-150 hover:border-[#B91C22] hover:text-[#B91C22] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C22]"
        >
          {muted ? (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M11 5L6 9H3v6h3l5 4V5z" />
              <path d="M22 9l-6 6M16 9l6 6" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M11 5L6 9H3v6h3l5 4V5z" />
              <path d="M15.5 8.5a5 5 0 010 7" />
              <path d="M18.5 5.5a9 9 0 010 13" />
            </svg>
          )}
        </button>
      </div>

      {/* Asymmetric Left-Third Title Lockup & Menu */}
      <section className="relative z-10 flex flex-1 flex-col justify-center px-7 sm:px-12 md:max-w-[540px] md:pl-16 lg:pl-24">
        {/* Bespoke inline SVG title emblem + hand-inked crimson thread */}
        <div className="mb-8">
          <svg
            viewBox="0 0 420 136"
            role="img"
            aria-label="still, you"
            className="h-auto w-[280px] sm:w-[340px] md:w-[380px] overflow-visible"
          >
            {/* Delicate hand-drawn red thread sweeping behind the title */}
            <path
              d="M 8 106 C 72 96, 128 118, 206 104 C 276 91, 330 112, 396 98"
              fill="none"
              stroke="#B91C22"
              strokeWidth="2.1"
              strokeLinecap="round"
              opacity="0.92"
            />
            <circle cx="396" cy="98" r="3" fill="#B91C22" />
            {/* Small ink poppy silhouette accent */}
            <path
              d="M 12 24 C 16 14, 26 14, 28 24 C 34 20, 38 28, 30 33 C 33 41, 22 44, 19 36 C 12 40, 7 32, 12 24 Z"
              fill="#B91C22"
              opacity="0.9"
            />
            <circle cx="21" cy="28" r="3.2" fill="#0C0B0C" />
            {/* Editorial Title Lockup */}
            <text
              x="44"
              y="84"
              fill="#0C0B0C"
              fontFamily="Cormorant Garamond, Georgia, serif"
              fontSize="74"
              fontWeight="500"
              letterSpacing="-0.02em"
            >
              still,
            </text>
            <text
              x="196"
              y="84"
              fill="#B91C22"
              fontFamily="Cormorant Garamond, Georgia, serif"
              fontStyle="italic"
              fontSize="74"
              fontWeight="500"
              letterSpacing="-0.01em"
            >
              you
            </text>
          </svg>
          <p className="mt-2 max-w-[34ch] font-body text-[15px] leading-relaxed text-[#57524E]">
            A quiet visual novel about memory, grief, and the red traces left behind.
          </p>
        </div>

        {/* Menu Actions (<= 3 primary actions) */}
        <div className="flex max-w-[280px] flex-col items-stretch gap-3">
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onStartNew();
            }}
            className="group flex min-h-[48px] items-center justify-between border border-[#0C0B0C] bg-[#0C0B0C] px-6 py-3 font-body text-[15px] font-medium tracking-wide text-[#F6F3EE] transition-colors duration-150 hover:border-[#B91C22] hover:bg-[#B91C22] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C22] whitespace-nowrap"
          >
            <span>{savedGame ? 'Begin Anew' : 'Begin'}</span>
            <span aria-hidden="true" className="text-sm opacity-75 transition-transform duration-150 group-hover:translate-x-1">
              →
            </span>
          </button>

          {savedGame && (
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onContinue();
              }}
              className="flex min-h-[46px] items-center justify-between border border-[#0C0B0C]/35 bg-[#F6F3EE]/90 px-6 py-2.5 font-body text-[15px] text-[#0C0B0C] transition-colors duration-150 hover:border-[#B91C22] hover:text-[#B91C22] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C22] whitespace-nowrap"
            >
              <span>Continue</span>
              <span className="font-mono-meta text-xs text-[#57524E]">
                {savedGame.discoveredClues.length}/{ALL_CLUE_IDS.length} clues
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenArchive();
            }}
            className="flex min-h-[44px] items-center justify-between border border-transparent px-1 py-2 font-body text-[14px] text-[#57524E] transition-colors duration-150 hover:text-[#0C0B0C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C22] whitespace-nowrap"
          >
            <span className="underline decoration-[#0C0B0C]/25 underline-offset-4 hover:decoration-[#B91C22]">
              Memory Archive
            </span>
            <span className="font-mono-meta text-xs text-[#57524E]">
              {archive.discoveredClues.length}/{ALL_CLUE_IDS.length} · {archive.unlockedEndings.length}/{ALL_ENDING_IDS.length}
            </span>
          </button>
        </div>
      </section>

      {/* Single flat borderless control-hint line in bottom safe margin */}
      <footer className="relative z-10 px-7 pb-5 pt-2 sm:px-12 md:pl-16 lg:pl-24">
        <p className="font-mono-meta text-[12px] tracking-wide text-[#57524E]">
          Click or Space Advance · 1–3 Choose · L Log · M Sound · Esc Pause
        </p>
      </footer>
    </main>
  );
}
