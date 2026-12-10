interface HudOverlayProps {
  actTitle: string;
  cluesFound: number;
  totalClues: number;
  muted: boolean;
  onOpenLog: () => void;
  onToggleMute: () => void;
  onPause: () => void;
}

export function HudOverlay({
  actTitle,
  cluesFound,
  totalClues,
  muted,
  onOpenLog,
  onToggleMute,
  onPause,
}: HudOverlayProps) {
  return (
    <div
      className="pointer-events-none relative z-30 flex w-full shrink-0 items-center justify-between gap-3 border-b border-[#F6F3EE]/12 bg-[#0C0B0C] px-3 py-2 md:fixed md:inset-x-0 md:top-0 md:border-b-0 md:bg-transparent md:p-5"
      aria-label="Story HUD"
    >
      {/* Top-Left: Quiet unboxed chapter & clue progress */}
      <div className="pointer-events-auto border border-[#F6F3EE]/15 bg-[#0C0B0C]/86 px-3.5 py-2 text-[#F6F3EE]">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
          <span className="font-display text-[16px] tracking-wide text-[#F6F3EE] sm:text-[17px]">
            {actTitle}
          </span>
          <span aria-hidden="true" className="text-[#F6F3EE]/35">
            ·
          </span>
          <span className="font-mono-meta text-[12px] text-[#E6E0D7]">
            Clues {cluesFound}/{totalClues}
          </span>
        </div>
      </div>

      {/* Top-Right: Compact world-matched utility buttons */}
      <div className="pointer-events-auto flex items-center gap-2">
        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => {
            e.currentTarget.blur();
            onOpenLog();
          }}
          aria-label="Open story transcript (L)"
          title="Story Log (L)"
          className="flex h-11 w-11 items-center justify-center border border-[#F6F3EE]/20 bg-[#0C0B0C]/86 text-[#F6F3EE] transition-colors duration-150 hover:border-[#B91C22] hover:text-[#B91C22] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C22]"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <path d="M5 6h14M5 12h14M5 18h9" strokeLinecap="round" />
          </svg>
        </button>

        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleMute();
          }}
          aria-label={muted ? 'Unmute ambient sound (M)' : 'Mute ambient sound (M)'}
          title={muted ? 'Unmute (M)' : 'Mute (M)'}
          className="flex h-11 w-11 items-center justify-center border border-[#F6F3EE]/20 bg-[#0C0B0C]/86 text-[#F6F3EE] transition-colors duration-150 hover:border-[#B91C22] hover:text-[#B91C22] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C22]"
        >
          {muted ? (
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M11 5L6 9H3v6h3l5 4V5z" />
              <path d="M22 9l-6 6M16 9l6 6" strokeLinecap="round" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M11 5L6 9H3v6h3l5 4V5z" />
              <path d="M15.5 8.5a5 5 0 010 7" strokeLinecap="round" />
              <path d="M18.5 5.5a9 9 0 010 13" strokeLinecap="round" />
            </svg>
          )}
        </button>

        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => {
            e.currentTarget.blur();
            onPause();
          }}
          aria-label="Pause game (Esc)"
          title="Pause (Esc)"
          className="flex h-11 w-11 items-center justify-center border border-[#F6F3EE]/20 bg-[#0C0B0C]/86 text-[#F6F3EE] transition-colors duration-150 hover:border-[#B91C22] hover:text-[#B91C22] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C22]"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <path d="M9 6v12M15 6v12" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}
