import { useState } from 'react';
import { ALL_CLUE_IDS, CLUE_HOTSPOTS } from '../story/clues';
import { buildGodotExportPayload } from '../story/engine';
import { ALL_ENDING_IDS, ENDING_NODES } from '../story/script';
import type { ArchiveState, TranscriptEntry } from '../story/types';

interface PauseModalProps {
  actTitle: string;
  cluesFound: number;
  totalClues: number;
  linesRead: number;
  onResume: () => void;
  onRestart: () => void;
  onReturnTitle: () => void;
}

export function PauseModal({
  actTitle,
  cluesFound,
  totalClues,
  linesRead,
  onResume,
  onRestart,
  onReturnTitle,
}: PauseModalProps) {
  const [exported, setExported] = useState(false);

  const handleGodotExport = () => {
    const payload = buildGodotExportPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'still_you_godot4_story.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setExported(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C0B0C]/86 p-5"
    >
      <div className="w-full max-w-md border border-[#F6F3EE]/20 bg-[#141214] p-7 text-[#F6F3EE] shadow-2xl">
        <p className="font-mono-meta text-[12px] tracking-widest text-[#B91C22]">
          Paused
        </p>
        <h2 id="pause-modal-title" className="mt-1 font-display text-3xl text-[#F6F3EE]">
          {actTitle}
        </h2>

        {/* Compact tabular-nums progress summary */}
        <div className="mt-5 grid grid-cols-2 gap-4 border-y border-[#F6F3EE]/12 py-4">
          <div>
            <p className="font-mono-meta text-[11px] text-[#A8A29E]">Clues Uncovered</p>
            <p className="mt-1 font-mono-meta text-xl text-[#F6F3EE]">
              {cluesFound}/{totalClues}
            </p>
          </div>
          <div>
            <p className="font-mono-meta text-[11px] text-[#A8A29E]">Passages Read</p>
            <p className="mt-1 font-mono-meta text-xl text-[#F6F3EE]">
              {linesRead}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="min-h-[46px] w-full border border-[#B91C22] bg-[#B91C22] px-5 py-2.5 font-body text-[15px] text-[#F6F3EE] transition-colors duration-150 hover:bg-[#99151A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C22]"
          >
            Resume
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="min-h-[44px] w-full border border-[#F6F3EE]/22 bg-transparent px-5 py-2.5 font-body text-[14px] text-[#F6F3EE] transition-colors duration-150 hover:border-[#F6F3EE]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C22]"
          >
            Restart Story
          </button>

          <button
            type="button"
            onClick={handleGodotExport}
            className="min-h-[44px] w-full border border-[#F6F3EE]/22 bg-transparent px-5 py-2.5 font-body text-[14px] text-[#E6E0D7] transition-colors duration-150 hover:border-[#B91C22] hover:text-[#F6F3EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C22]"
          >
            {exported ? 'Exported Godot 4 Story JSON' : 'Export Godot 4 Story JSON'}
          </button>

          <button
            type="button"
            onClick={onReturnTitle}
            className="mt-1 min-h-[42px] w-full px-5 py-2 font-body text-[14px] text-[#A8A29E] transition-colors duration-150 hover:text-[#F6F3EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C22]"
          >
            Return to Title
          </button>
        </div>
      </div>
    </div>
  );
}

interface TranscriptModalProps {
  entries: TranscriptEntry[];
  onClose: () => void;
}

export function TranscriptModal({ entries, onClose }: TranscriptModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="transcript-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C0B0C]/88 p-4 sm:p-8"
    >
      <div className="flex max-h-[84vh] w-full max-w-2xl flex-col border border-[#F6F3EE]/20 bg-[#141214] text-[#F6F3EE]">
        <div className="flex items-center justify-between border-b border-[#F6F3EE]/12 px-6 py-4">
          <h2 id="transcript-title" className="font-display text-2xl text-[#F6F3EE]">
            Memory Transcript
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close transcript"
            className="flex h-10 w-10 items-center justify-center border border-[#F6F3EE]/20 text-[#E6E0D7] transition-colors hover:border-[#B91C22] hover:text-[#F6F3EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C22]"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {entries.length === 0 ? (
            <p className="font-body text-sm italic text-[#A8A29E]">
              No passages recorded yet.
            </p>
          ) : (
            entries.map((entry, idx) => (
              <div key={`${entry.nodeId}-${idx}`} className="border-b border-[#F6F3EE]/8 pb-4 last:border-b-0">
                {entry.speaker && (
                  <p className="mb-1 font-mono-meta text-[11px] tracking-wider text-[#B91C22]">
                    {entry.speaker}
                  </p>
                )}
                <p
                  className={`font-body text-[15px] leading-relaxed ${
                    entry.isChoice ? 'italic text-[#E6E0D7]' : 'text-[#F6F3EE]'
                  }`}
                >
                  {entry.text}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

interface ArchiveModalProps {
  archive: ArchiveState;
  onClose: () => void;
}

export function ArchiveModal({ archive, onClose }: ArchiveModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="archive-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C0B0C]/88 p-4 sm:p-8"
    >
      <div className="flex max-h-[86vh] w-full max-w-3xl flex-col border border-[#F6F3EE]/20 bg-[#141214] text-[#F6F3EE]">
        <div className="flex items-center justify-between border-b border-[#F6F3EE]/12 px-6 py-4">
          <div>
            <h2 id="archive-title" className="font-display text-2xl text-[#F6F3EE]">
              Memory Archive
            </h2>
            <p className="font-mono-meta text-xs text-[#A8A29E]">
              {archive.discoveredClues.length}/{ALL_CLUE_IDS.length} clues · {archive.unlockedEndings.length}/{ALL_ENDING_IDS.length} endings
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close memory archive"
            className="flex h-10 w-10 items-center justify-center border border-[#F6F3EE]/20 text-[#E6E0D7] transition-colors hover:border-[#B91C22] hover:text-[#F6F3EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C22]"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 space-y-8 overflow-y-auto px-6 py-6">
          {/* Endings Section */}
          <div>
            <h3 className="mb-3 font-mono-meta text-xs tracking-wider text-[#B91C22]">
              Endings Reached
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {ALL_ENDING_IDS.map((endingId, idx) => {
                const ending = ENDING_NODES[endingId];
                const unlocked = archive.unlockedEndings.includes(endingId);
                return (
                  <div
                    key={endingId}
                    className={`border p-4 ${
                      unlocked
                        ? 'border-[#B91C22]/70 bg-[#1B1213]'
                        : 'border-[#F6F3EE]/12 bg-[#0C0B0C]/60'
                    }`}
                  >
                    <p className="font-mono-meta text-[11px] text-[#A8A29E]">
                      0{idx + 1}
                    </p>
                    <p className="mt-1 font-display text-lg text-[#F6F3EE]">
                      {unlocked ? ending.endingTitle : 'Unremembered'}
                    </p>
                    <p className="mt-1.5 font-body text-xs leading-relaxed text-[#A8A29E]">
                      {unlocked ? ending.subtitle : 'Reach this ending to preserve it here.'}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Clues Section */}
          <div>
            <h3 className="mb-3 font-mono-meta text-xs tracking-wider text-[#B91C22]">
              Symbolic Traces
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {ALL_CLUE_IDS.map((clueId) => {
                const clue = CLUE_HOTSPOTS[clueId];
                const found = archive.discoveredClues.includes(clueId);
                return (
                  <div
                    key={clueId}
                    className={`border p-4 ${
                      found
                        ? 'border-[#F6F3EE]/22 bg-[#171517]'
                        : 'border-[#F6F3EE]/10 bg-[#0C0B0C]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-display text-lg text-[#F6F3EE]">
                        {found ? clue.label : 'Faded Object'}
                      </p>
                      <span className="font-mono-meta text-[11px] text-[#B91C22]">
                        {found ? clue.symbolTag : `Act ${clue.act}`}
                      </span>
                    </div>
                    <p className="mt-1.5 font-body text-xs leading-relaxed text-[#A8A29E]">
                      {found
                        ? clue.archiveSummary
                        : 'Still hidden somewhere inside the quiet house.'}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
