import { useCallback, useEffect, useState } from 'react';
import { ambientAudio } from './audio/ambientAudio';
import { DialogueBox } from './components/DialogueBox';
import { EndingScreen } from './components/EndingScreen';
import { HudOverlay } from './components/HudOverlay';
import { MemoryReconstruction } from './components/MemoryReconstruction';
import { ArchiveModal, PauseModal, TranscriptModal } from './components/Modals';
import { SceneStage } from './components/SceneStage';
import { TitleScreen } from './components/TitleScreen';
import {
  ARCHIVE_STORAGE_KEY,
  SAVE_STORAGE_KEY,
  advanceDialogue,
  clearActiveFlashback,
  completeReconstruction,
  createInitialGameState,
  deserializeArchive,
  deserializeSave,
  exitClueFocus,
  getCurrentNode,
  getExploreProgress,
  getStoryStats,
  inspectClue,
  mergeArchiveWithClues,
  mergeArchiveWithEnding,
  proceedFromExplore,
  selectChoice,
  serializeSave,
  toggleReconstructionItem,
} from './story/engine';
import type { ArchiveState, GameScreen, GameState } from './story/types';

function readInitialSave(): GameState | null {
  try {
    return deserializeSave(window.localStorage.getItem(SAVE_STORAGE_KEY));
  } catch {
    return null;
  }
}

function readInitialArchive(): ArchiveState {
  try {
    return deserializeArchive(window.localStorage.getItem(ARCHIVE_STORAGE_KEY));
  } catch {
    return deserializeArchive(null);
  }
}

export default function App() {
  const [savedGame, setSavedGame] = useState<GameState | null>(() => readInitialSave());
  const [archive, setArchive] = useState<ArchiveState>(() => readInitialArchive());
  const [gameState, setGameState] = useState<GameState>(() =>
    readInitialSave() ?? createInitialGameState()
  );
  const [screen, setScreen] = useState<GameScreen>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') === '1' ? 'playing' : 'title';
  });
  const [muted, setMuted] = useState(false);
  const [showLog, setShowLog] = useState(false);
  const [showArchive, setShowArchive] = useState(false);
  const [advanceSignal, setAdvanceSignal] = useState(0);

  const currentNode = getCurrentNode(gameState);
  const stats = getStoryStats(gameState);

  // Sync document.body.dataset.state for predictable state machine inspection
  useEffect(() => {
    const bodyState =
      screen === 'ending' || currentNode.kind === 'ending'
        ? 'gameover'
        : screen;
    document.body.dataset.state = bodyState;
  }, [screen, currentNode.kind]);

  // Keep ambient audio mood & pause state synchronized
  useEffect(() => {
    if (screen === 'title') {
      ambientAudio.setMood('title');
      ambientAudio.setPaused(false);
    } else if (screen === 'paused') {
      ambientAudio.setPaused(true);
    } else {
      ambientAudio.setPaused(false);
      ambientAudio.setMood(currentNode.mood);
    }
  }, [screen, currentNode.mood]);

  // Persist save state during play
  useEffect(() => {
    if (screen !== 'playing') return;
    try {
      window.localStorage.setItem(SAVE_STORAGE_KEY, serializeSave(gameState));
      setSavedGame(gameState);
    } catch {
      // Ignore storage quota errors
    }
  }, [gameState, screen]);

  // Persist archive updates
  useEffect(() => {
    try {
      window.localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(archive));
    } catch {
      // Ignore storage quota errors
    }
  }, [archive]);

  // Trigger audio swell & auto-clear timer for blurry flashbacks
  useEffect(() => {
    if (!gameState.activeFlashback || screen !== 'playing') return;
    ambientAudio.playFlashbackSwell();

    const timer = window.setTimeout(() => {
      setGameState((prev) => clearActiveFlashback(prev));
    }, 3500);

    return () => window.clearTimeout(timer);
  }, [gameState.activeFlashback, screen]);

  // Detect arrival at an Ending node
  useEffect(() => {
    if (screen === 'playing' && currentNode.kind === 'ending') {
      setScreen('ending');
      setArchive((prev) =>
        mergeArchiveWithEnding(prev, gameState, currentNode.endingId)
      );
      try {
        window.localStorage.removeItem(SAVE_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
      setSavedGame(null);
    }
  }, [screen, currentNode, gameState]);

  const handleStartNew = useCallback(() => {
    ambientAudio.unlock();
    const fresh = createInitialGameState();
    setGameState(fresh);
    setShowLog(false);
    setShowArchive(false);
    setScreen('playing');
    document.body.dataset.state = 'playing';
  }, []);

  const handleContinue = useCallback(() => {
    ambientAudio.unlock();
    if (savedGame) {
      setGameState(savedGame);
    }
    setShowLog(false);
    setShowArchive(false);
    setScreen('playing');
    document.body.dataset.state = 'playing';
  }, [savedGame]);

  const handleToggleMute = useCallback(() => {
    ambientAudio.unlock();
    setMuted((prev) => {
      const next = !prev;
      ambientAudio.setMuted(next);
      return next;
    });
  }, []);

  const handleAdvanceDialogue = useCallback(() => {
    ambientAudio.unlock();
    setGameState((prev) => advanceDialogue(prev));
  }, []);

  const handleInspectClue = useCallback((clueId: string) => {
    ambientAudio.unlock();
    ambientAudio.playClueChime();
    setGameState((prev) => {
      const next = inspectClue(prev, clueId);
      setArchive((arch) => mergeArchiveWithClues(arch, next.discoveredClues));
      return next;
    });
  }, []);

  const handleProceedExplore = useCallback(() => {
    ambientAudio.unlock();
    const node = getCurrentNode(gameState);
    if (node.kind === 'explore' && node.proceedSfx) {
      ambientAudio.playSfx(node.proceedSfx);
    } else {
      ambientAudio.playChoiceConfirm();
    }
    setGameState((prev) => proceedFromExplore(prev));
  }, [gameState]);

  const handleExitClueFocus = useCallback(() => {
    ambientAudio.unlock();
    setGameState((prev) => exitClueFocus(prev));
  }, []);

  const handleSelectChoice = useCallback((choiceId: string) => {
    ambientAudio.unlock();
    ambientAudio.playChoiceConfirm();
    setGameState((prev) => selectChoice(prev, choiceId));
  }, []);

  const handleRevealReconstruction = useCallback((itemId: string) => {
    ambientAudio.unlock();
    ambientAudio.playClueChime();
    setGameState((prev) => toggleReconstructionItem(prev, itemId));
  }, []);

  const handleCompleteReconstruction = useCallback(() => {
    ambientAudio.unlock();
    ambientAudio.playFlashbackSwell();
    setGameState((prev) => completeReconstruction(prev));
  }, []);

  // Unified global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;

      const key = event.key;

      // Global mute toggle
      if (key === 'm' || key === 'M') {
        event.preventDefault();
        handleToggleMute();
        return;
      }

      // Close secondary modals on Escape
      if (key === 'Escape') {
        if (showArchive) {
          event.preventDefault();
          setShowArchive(false);
          return;
        }
        if (showLog) {
          event.preventDefault();
          setShowLog(false);
          return;
        }
        if (screen === 'playing') {
          event.preventDefault();
          setScreen('paused');
          return;
        }
        if (screen === 'paused') {
          event.preventDefault();
          setScreen('playing');
          return;
        }
      }

      // Title screen Start handshake via Enter or Space
      if (screen === 'title' && !showArchive) {
        if (key === 'Enter' || key === ' ') {
          event.preventDefault();
          handleStartNew();
        }
        return;
      }

      if (screen !== 'playing' || showLog || showArchive) {
        if ((key === 'p' || key === 'P') && screen === 'paused') {
          event.preventDefault();
          setScreen('playing');
        }
        return;
      }

      if (key === 'p' || key === 'P') {
        event.preventDefault();
        setScreen('paused');
        return;
      }

      if (key === 'l' || key === 'L') {
        event.preventDefault();
        setShowLog(true);
        return;
      }

      if (key === 'Backspace' && currentNode.kind === 'dialogue' && currentNode.focusClueId && currentNode.id.includes('_clue_')) {
        event.preventDefault();
        handleExitClueFocus();
        return;
      }

      if (currentNode.kind === 'dialogue' && (key === ' ' || key === 'Enter')) {
        event.preventDefault();
        ambientAudio.unlock();
        setAdvanceSignal((n) => n + 1);
        return;
      }

      if (currentNode.kind === 'choice') {
        const idx = key === '1' ? 0 : key === '2' ? 1 : key === '3' ? 2 : -1;
        if (idx >= 0 && currentNode.choices[idx]) {
          event.preventDefault();
          handleSelectChoice(currentNode.choices[idx].id);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screen,
    showLog,
    showArchive,
    currentNode,
    handleStartNew,
    handleToggleMute,
    handleSelectChoice,
    handleExitClueFocus,
  ]);

  // --- TITLE SCREEN ---
  if (screen === 'title') {
    return (
      <>
        <TitleScreen
          savedGame={savedGame}
          archive={archive}
          muted={muted}
          onStartNew={handleStartNew}
          onContinue={handleContinue}
          onOpenArchive={() => setShowArchive(true)}
          onToggleMute={handleToggleMute}
        />
        {showArchive && (
          <ArchiveModal
            archive={archive}
            onClose={() => setShowArchive(false)}
          />
        )}
      </>
    );
  }

  // --- ENDING SCREEN ---
  if (screen === 'ending' && currentNode.kind === 'ending') {
    return (
      <>
        <EndingScreen
          ending={currentNode}
          cluesFound={stats.cluesFound}
          archive={archive}
          onPlayAgain={handleStartNew}
          onOpenArchive={() => setShowArchive(true)}
          onReturnTitle={() => setScreen('title')}
        />
        {showArchive && (
          <ArchiveModal
            archive={archive}
            onClose={() => setShowArchive(false)}
          />
        )}
      </>
    );
  }

  // --- PLAYING / PAUSED SHELL ---
  const exploreNode = currentNode.kind === 'explore' ? currentNode : null;
  const exploreProgress = exploreNode
    ? getExploreProgress(gameState, exploreNode)
    : undefined;
  const focusClueId =
    currentNode.kind === 'dialogue' ? currentNode.focusClueId ?? null : null;
  const canExitFocus = Boolean(
    focusClueId && currentNode.kind === 'dialogue' && currentNode.id.includes('_clue_')
  );

  return (
    <main
      className="relative flex h-full w-full flex-col overflow-hidden bg-[#0C0B0C] text-[#F6F3EE]"
      aria-label="still, you — Story Stage"
    >
      <HudOverlay
        actTitle={currentNode.actTitle}
        cluesFound={stats.cluesFound}
        totalClues={stats.totalClues}
        muted={muted}
        onOpenLog={() => setShowLog(true)}
        onToggleMute={handleToggleMute}
        onPause={() => setScreen('paused')}
      />

      <SceneStage
        scene={currentNode.scene}
        exploreNode={exploreNode}
        focusClueId={focusClueId}
        canExitFocus={canExitFocus}
        discoveredClues={gameState.discoveredClues}
        activeFlashback={gameState.activeFlashback}
        paused={screen === 'paused'}
        onInspectClue={handleInspectClue}
        onExitClueFocus={handleExitClueFocus}
      />

      {currentNode.kind === 'reconstruct' ? (
        <MemoryReconstruction
          node={currentNode}
          reconstructedIds={gameState.reconstructedIds}
          onRevealItem={handleRevealReconstruction}
          onComplete={handleCompleteReconstruction}
        />
      ) : currentNode.kind !== 'ending' ? (
        <DialogueBox
          key={currentNode.id}
          node={currentNode}
          exploreProgress={exploreProgress}
          onAdvanceDialogue={handleAdvanceDialogue}
          onProceedExplore={handleProceedExplore}
          onSelectChoice={handleSelectChoice}
          advanceSignal={advanceSignal}
        />
      ) : null}

      {screen === 'paused' && (
        <PauseModal
          actTitle={currentNode.actTitle}
          cluesFound={stats.cluesFound}
          totalClues={stats.totalClues}
          linesRead={stats.linesRead}
          onResume={() => setScreen('playing')}
          onRestart={handleStartNew}
          onReturnTitle={() => setScreen('title')}
        />
      )}

      {showLog && (
        <TranscriptModal
          entries={gameState.transcript}
          onClose={() => setShowLog(false)}
        />
      )}

      {showArchive && (
        <ArchiveModal
          archive={archive}
          onClose={() => setShowArchive(false)}
        />
      )}
    </main>
  );
}
