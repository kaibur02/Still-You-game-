import { ALL_CLUE_IDS } from '../story/clues';
import { ALL_ENDING_IDS } from '../story/script';
import type { ArchiveState, EndingNode } from '../story/types';
import { SceneStage } from './SceneStage';

interface EndingScreenProps {
  ending: EndingNode;
  cluesFound: number;
  archive: ArchiveState;
  onPlayAgain: () => void;
  onOpenArchive: () => void;
  onReturnTitle: () => void;
}

export function EndingScreen({
  ending,
  cluesFound,
  archive,
  onPlayAgain,
  onOpenArchive,
  onReturnTitle,
}: EndingScreenProps) {
  return (
    <main
      className="relative flex h-full w-full flex-col overflow-hidden bg-[#0C0B0C] text-[#F6F3EE]"
      aria-label={`Ending: ${ending.endingTitle}`}
    >
      {/* Background epilogue art */}
      <div className="pointer-events-none absolute inset-0 opacity-45">
        <SceneStage
          scene={ending.scene}
          exploreNode={null}
          focusClueId={null}
          canExitFocus={false}
          discoveredClues={[]}
          activeFlashback={null}
          paused={false}
          visualFilter={ending.visualFilter}
          onInspectClue={() => {}}
          onExitClueFocus={() => {}}
        />
      </div>

      {/* Measured contrast veil */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0C0B0C]/80 via-[#0C0B0C]/76 to-[#0C0B0C]/95"
      />

      {/* Focused literary epilogue card */}
      <section className="relative z-10 flex h-full w-full items-center justify-center overflow-y-auto px-5 py-10">
        <div className="w-full max-w-2xl border border-[#F6F3EE]/18 bg-[#0C0B0C]/90 p-7 sm:p-10">
          <p className="font-mono-meta text-xs tracking-widest text-[#B91C22]">
            {ending.endingNumber}
          </p>
          <h1 className="mt-2 font-display text-4xl font-medium text-[#F6F3EE] sm:text-5xl">
            {ending.endingTitle}
          </h1>
          <p className="mt-2 font-display text-xl italic text-[#E6E0D7]">
            {ending.subtitle}
          </p>

          <div className="my-6 h-[1px] w-16 bg-[#B91C22]" aria-hidden="true" />

          <div className="space-y-4">
            {ending.epilogueLines.map((line, i) => (
              <p
                key={i}
                className="font-body text-[16px] leading-[1.75] text-[#F6F3EE]/92"
              >
                {line}
              </p>
            ))}
          </div>

          {/* Remembrance metrics */}
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#F6F3EE]/12 pt-5 font-mono-meta text-xs text-[#A8A29E]">
            <span>
              Clues Uncovered: {cluesFound}/{ALL_CLUE_IDS.length}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Endings Preserved: {archive.unlockedEndings.length}/{ALL_ENDING_IDS.length}
            </span>
          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              data-start="true"
              onClick={onPlayAgain}
              className="min-h-[46px] whitespace-nowrap border border-[#B91C22] bg-[#B91C22] px-6 py-2.5 font-body text-[14px] text-[#F6F3EE] transition-colors duration-150 hover:bg-[#99151A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C22]"
            >
              Play Again
            </button>

            <button
              type="button"
              onClick={onOpenArchive}
              className="min-h-[46px] whitespace-nowrap border border-[#F6F3EE]/25 bg-transparent px-5 py-2.5 font-body text-[14px] text-[#F6F3EE] transition-colors duration-150 hover:border-[#F6F3EE]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C22]"
            >
              Memory Archive
            </button>

            <button
              type="button"
              onClick={onReturnTitle}
              className="min-h-[46px] whitespace-nowrap px-4 py-2.5 font-body text-[14px] text-[#A8A29E] transition-colors duration-150 hover:text-[#F6F3EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C22]"
            >
              Title Screen
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
