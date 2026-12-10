import type { ReconstructNode } from '../story/types';

interface MemoryReconstructionProps {
  node: ReconstructNode;
  reconstructedIds: string[];
  onRevealItem: (itemId: string) => void;
  onComplete: () => void;
}

export function MemoryReconstruction({
  node,
  reconstructedIds,
  onRevealItem,
  onComplete,
}: MemoryReconstructionProps) {
  const allRevealed = node.items.every((item) => reconstructedIds.includes(item.id));

  return (
    <section
      aria-label="Memory Reconstruction"
      className="relative z-20 flex w-full flex-1 flex-col justify-center overflow-y-auto bg-[#0C0B0C]/84 px-5 py-6 md:absolute md:inset-0 md:bg-[#0C0B0C]/72 md:px-10 md:py-16"
    >
      <div className="mx-auto w-full max-w-4xl">
        <div className="mb-6 text-center">
          <p className="font-mono-meta text-xs tracking-widest text-[#B91C22]">
            {reconstructedIds.length} / {node.items.length} Memories Bound
          </p>
          <h2 className="mt-2 font-display text-2xl italic text-[#F6F3EE] sm:text-3xl">
            {node.prompt}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {node.items.map((item) => {
            const revealed = reconstructedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onRevealItem(item.id);
                }}
                aria-pressed={revealed}
                className={`flex min-h-[168px] flex-col justify-between border p-5 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C22] ${
                  revealed
                    ? 'border-[#B91C22] bg-[#160D0E]/95 text-[#F6F3EE]'
                    : 'border-[#F6F3EE]/25 bg-[#0C0B0C]/92 text-[#F6F3EE] hover:border-[#B91C22]'
                }`}
              >
                <div>
                  <p className="font-mono-meta text-[11px] tracking-wider text-[#B91C22]">
                    {item.symbol}
                  </p>
                  <h3 className="mt-1.5 font-display text-xl text-[#F6F3EE]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 font-body text-[14px] leading-relaxed text-[#E6E0D7]">
                    {revealed ? item.truthLine : item.prompt}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#F6F3EE]/12">
                  <span className="font-mono-meta text-[11px] tracking-wide text-[#A8A29E]">
                    {revealed ? 'Remembered' : 'Pull the red thread →'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-7 flex justify-center">
          <button
            type="button"
            disabled={!allRevealed}
            onClick={(e) => {
              e.currentTarget.blur();
              onComplete();
            }}
            className={`min-h-[48px] whitespace-nowrap border px-8 py-3 font-body text-[15px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B91C22] ${
              allRevealed
                ? 'border-[#B91C22] bg-[#B91C22] text-[#F6F3EE] hover:bg-[#99151A]'
                : 'cursor-not-allowed border-[#F6F3EE]/20 bg-[#0C0B0C]/80 text-[#A8A29E]/60'
            }`}
          >
            {allRevealed ? 'Speak her name →' : 'Uncover all three truths to remember'}
          </button>
        </div>
      </div>
    </section>
  );
}
