import { useEffect, useMemo, useRef, useState } from 'react';
import { ambientAudio } from '../audio/ambientAudio';
import { findSfxTriggerCharIndex } from '../story/camera';
import type { ChoiceNode, DialogueNode, ExploreNode } from '../story/types';

interface DialogueBoxProps {
  node: DialogueNode | ExploreNode | ChoiceNode;
  exploreProgress?: { foundInRoom: number; totalInRoom: number; canProceed: boolean };
  onAdvanceDialogue: () => void;
  onProceedExplore: () => void;
  onSelectChoice: (choiceId: string) => void;
  /** External trigger to finish typing or advance (e.g. Space/Enter key) */
  advanceSignal: number;
}

export function DialogueBox({
  node,
  exploreProgress,
  onAdvanceDialogue,
  onProceedExplore,
  onSelectChoice,
  advanceSignal,
}: DialogueBoxProps) {
  const fullText = node.kind === 'dialogue' ? node.text : node.prompt;
  const [visibleChars, setVisibleChars] = useState(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return fullText.length;
    }
    return 0;
  });
  const handledSignalRef = useRef(advanceSignal);
  const playedSfxRef = useRef<Set<number>>(new Set());

  const isComplete = visibleChars >= fullText.length;

  // Precompute word-synced sound effect trigger character indices
  const sfxSchedule = useMemo(() => {
    if (node.kind !== 'dialogue' || !node.sfxCues?.length) return [];
    return node.sfxCues.map((cue, index) => ({
      index,
      id: cue.id,
      triggerAt: findSfxTriggerCharIndex(fullText, cue.triggerWord),
    }));
  }, [node, fullText]);

  // Fire any timed sound effects as the typewriter passes their matched word
  useEffect(() => {
    if (sfxSchedule.length === 0) return;
    for (const item of sfxSchedule) {
      if (visibleChars >= item.triggerAt && !playedSfxRef.current.has(item.index)) {
        playedSfxRef.current.add(item.index);
        ambientAudio.playSfx(item.id);
      }
    }
  }, [visibleChars, sfxSchedule]);

  // Smooth typewriter reveal with gentle felt-paper tick every 3rd character
  useEffect(() => {
    if (visibleChars >= fullText.length) return;

    const char = fullText[visibleChars];
    const delay =
      char === '.' || char === '—' || char === '?' || char === '!'
        ? 100
        : char === ','
        ? 60
        : 22;

    const timer = window.setTimeout(() => {
      const nextCount = visibleChars + 1;
      setVisibleChars(nextCount);
      if (nextCount % 3 === 1 && char && char !== ' ') {
        ambientAudio.playTypewriterTick();
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [visibleChars, fullText]);

  // Deterministic Space / Enter advance handling via ref
  useEffect(() => {
    if (advanceSignal === handledSignalRef.current) return;
    handledSignalRef.current = advanceSignal;

    if (node.kind !== 'dialogue') return;
    if (!isComplete) {
      setVisibleChars(fullText.length);
    } else {
      onAdvanceDialogue();
    }
  }, [advanceSignal, node.kind, isComplete, fullText.length, onAdvanceDialogue]);

  const handleDialogueClick = () => {
    if (node.kind !== 'dialogue') return;
    if (!isComplete) {
      setVisibleChars(fullText.length);
    } else {
      onAdvanceDialogue();
    }
  };

  // --- EXPLORE MODE: Compact editorial strip so >= 85% of the illustrated room stays open ---
  if (node.kind === 'explore') {
    const found = exploreProgress?.foundInRoom ?? 0;
    const total = exploreProgress?.totalInRoom ?? node.hotspotIds.length;
    const canProceed = exploreProgress?.canProceed ?? false;

    return (
      <section
        aria-label="Room exploration controls"
        className="relative z-20 flex w-full flex-1 flex-col justify-between border-t border-[#F6F3EE]/15 bg-[#0C0B0C]/95 px-5 py-5 md:absolute md:inset-x-0 md:bottom-0 md:flex-none md:px-10 md:py-4"
      >
        <div className="mx-auto flex w-full max-w-4xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <p className="font-mono-meta text-[12px] tracking-wide text-[#A8A29E]">
              Search the room · {found}/{total} traces found
            </p>
            <p className="mt-1 font-body text-[15px] leading-relaxed text-[#F6F3EE] [text-wrap:pretty] sm:text-[16px]">
              {fullText.slice(0, visibleChars)}
            </p>
          </div>

          <button
            type="button"
            disabled={!canProceed}
            onClick={(e) => {
              e.currentTarget.blur();
              onProceedExplore();
            }}
            className={`min-h-[46px] shrink-0 whitespace-nowrap border px-5 py-2.5 font-body text-[14px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C22] ${
              canProceed
                ? 'border-[#B91C22] bg-[#B91C22] text-[#F6F3EE] hover:bg-[#99151A]'
                : 'cursor-not-allowed border-[#F6F3EE]/20 bg-transparent text-[#A8A29E]/60'
            }`}
          >
            {canProceed
              ? `${node.proceedLabel} →`
              : `Find at least ${node.minCluesToProceed} ${node.minCluesToProceed === 1 ? 'trace' : 'traces'}`}
          </button>
        </div>
      </section>
    );
  }

  // --- CHOICE MODE: Focused emotional choice stack ---
  if (node.kind === 'choice') {
    return (
      <section
        aria-label="Emotional choice"
        className="relative z-20 flex w-full flex-1 flex-col justify-center border-t border-[#F6F3EE]/15 bg-[#0C0B0C]/96 px-5 py-5 md:absolute md:inset-x-0 md:bottom-0 md:flex-none md:px-10 md:py-6"
      >
        <div className="mx-auto w-full max-w-3xl">
          <p className="mb-4 font-display text-xl italic text-[#F6F3EE] [text-wrap:balance] sm:text-2xl">
            {fullText.slice(0, visibleChars)}
          </p>

          <div className="flex flex-col gap-2.5">
            {node.choices.map((choice, idx) => (
              <button
                key={choice.id}
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onSelectChoice(choice.id);
                }}
                className="group flex min-h-[48px] w-full items-center gap-4 border border-[#F6F3EE]/20 bg-[#151315] px-4 py-3 text-left font-body text-[15px] leading-snug text-[#F6F3EE] transition-colors duration-150 hover:border-[#B91C22] hover:bg-[#B91C22]/18 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C22]"
              >
                <span className="font-mono-meta text-xs text-[#B91C22] group-hover:text-[#F6F3EE]">
                  0{idx + 1}
                </span>
                <span className="flex-1">{choice.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // --- DIALOGUE MODE: Editorial typewriter reading box ---
  return (
    <section
      aria-label="Story dialogue"
      className="relative z-20 flex w-full flex-1 flex-col justify-between border-t border-[#F6F3EE]/15 bg-[#0C0B0C]/95 md:absolute md:inset-x-0 md:bottom-0 md:min-h-[164px] md:flex-none"
    >
      <button
        type="button"
        onClick={(e) => {
          e.currentTarget.blur();
          handleDialogueClick();
        }}
        aria-label={isComplete ? 'Advance story' : 'Reveal full line'}
        className="flex h-full w-full flex-1 flex-col justify-between px-6 py-5 text-left transition-colors duration-150 hover:bg-[#141214]/80 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#B91C22] sm:px-10 sm:py-6"
      >
        <div className="mx-auto w-full max-w-3xl">
          {(node.speaker || node.crimsonEmphasis) && (
            <div className="mb-2 flex items-center gap-3">
              {node.crimsonEmphasis && (
                <span aria-hidden="true" className="h-[1.5px] w-6 bg-[#B91C22]" />
              )}
              {node.speaker && (
                <span className="font-mono-meta text-[12px] tracking-wider text-[#B91C22]">
                  {node.speaker}
                </span>
              )}
            </div>
          )}

          <p
            className={`min-h-[3.4em] font-body text-[17px] leading-[1.7] [text-wrap:pretty] sm:text-[18px] ${
              node.italic ? 'italic text-[#E6E0D7]' : 'text-[#F6F3EE]'
            }`}
          >
            <span>{fullText.slice(0, visibleChars)}</span>
            {!isComplete && (
              <span
                aria-hidden="true"
                className="animate-caret ml-0.5 inline-block h-[1em] w-[1.5px] bg-[#B91C22] align-text-bottom"
              />
            )}
          </p>
        </div>

        <div className="mx-auto mt-3 flex w-full max-w-3xl items-center justify-end">
          <span className="font-mono-meta text-[12px] tracking-wide text-[#A8A29E]">
            {isComplete ? 'Continue →' : 'Reveal'}
          </span>
        </div>
      </button>
    </section>
  );
}
