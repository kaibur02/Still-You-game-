import { ALL_CLUE_IDS, CLUE_HOTSPOTS, RECONSTRUCTION_ITEMS } from './clues';
import { ALL_ENDING_IDS, ALL_STORY_NODES, START_NODE_ID, STORY_NODE_MAP } from './script';
import type {
  ArchiveState,
  EmotionalTone,
  EndingId,
  ExploreNode,
  GameState,
  StoryNode,
} from './types';

export const SAVE_STORAGE_KEY = 'still_you_save_v1';
export const ARCHIVE_STORAGE_KEY = 'still_you_archive_v1';

export function createInitialGameState(now: number = Date.now()): GameState {
  const startNode = STORY_NODE_MAP[START_NODE_ID];
  const initialTranscript =
    startNode && startNode.kind === 'dialogue'
      ? [{ nodeId: startNode.id, speaker: startNode.speaker, text: startNode.text }]
      : [];

  return {
    currentNodeId: START_NODE_ID,
    discoveredClues: [],
    reconstructedIds: [],
    affinities: {
      holding: 0,
      speaking: 0,
      quiet: 0,
    },
    choicesMade: {},
    transcript: initialTranscript,
    activeFlashback: startNode?.kind === 'dialogue' ? startNode.flashback ?? null : null,
    startedAt: now,
  };
}

export function createEmptyArchive(): ArchiveState {
  return {
    unlockedEndings: [],
    discoveredClues: [],
    playthroughs: 0,
  };
}

export function getCurrentNode(state: GameState): StoryNode {
  return STORY_NODE_MAP[state.currentNodeId] ?? STORY_NODE_MAP[START_NODE_ID];
}

function appendTranscript(
  state: GameState,
  node: StoryNode
): GameState['transcript'] {
  if (node.kind !== 'dialogue') return state.transcript;
  const last = state.transcript[state.transcript.length - 1];
  if (last && last.nodeId === node.id) {
    return state.transcript;
  }
  return [
    ...state.transcript,
    {
      nodeId: node.id,
      speaker: node.speaker,
      text: node.text,
    },
  ];
}

export function advanceDialogue(state: GameState): GameState {
  const node = getCurrentNode(state);
  if (node.kind !== 'dialogue') return state;

  const nextNode = STORY_NODE_MAP[node.nextNodeId];
  if (!nextNode) return state;

  return {
    ...state,
    currentNodeId: nextNode.id,
    transcript: appendTranscript(state, nextNode),
    activeFlashback:
      nextNode.kind === 'dialogue' ? nextNode.flashback ?? null : null,
  };
}

export function inspectClue(state: GameState, clueId: string): GameState {
  const node = getCurrentNode(state);
  if (node.kind !== 'explore') return state;
  if (!node.hotspotIds.includes(clueId)) return state;

  const hotspot = CLUE_HOTSPOTS[clueId];
  if (!hotspot) return state;

  const targetNode = STORY_NODE_MAP[hotspot.inspectNodeId];
  if (!targetNode) return state;

  const discoveredClues = state.discoveredClues.includes(clueId)
    ? state.discoveredClues
    : [...state.discoveredClues, clueId];

  return {
    ...state,
    currentNodeId: targetNode.id,
    discoveredClues,
    transcript: appendTranscript(state, targetNode),
    activeFlashback:
      targetNode.kind === 'dialogue' ? targetNode.flashback ?? null : null,
  };
}

export function exitClueFocus(state: GameState): GameState {
  const node = getCurrentNode(state);
  if (node.kind !== 'dialogue' || !node.focusClueId) return state;

  const hotspot = CLUE_HOTSPOTS[node.focusClueId];
  if (!hotspot) return state;

  const returnNode = STORY_NODE_MAP[hotspot.returnExploreNodeId];
  if (!returnNode) return state;

  return {
    ...state,
    currentNodeId: returnNode.id,
    activeFlashback: null,
  };
}

export function getExploreProgress(
  state: GameState,
  node: ExploreNode
): { foundInRoom: number; totalInRoom: number; canProceed: boolean } {
  const foundInRoom = node.hotspotIds.filter((id) =>
    state.discoveredClues.includes(id)
  ).length;
  return {
    foundInRoom,
    totalInRoom: node.hotspotIds.length,
    canProceed: foundInRoom >= node.minCluesToProceed,
  };
}

export function proceedFromExplore(state: GameState): GameState {
  const node = getCurrentNode(state);
  if (node.kind !== 'explore') return state;

  const { canProceed } = getExploreProgress(state, node);
  if (!canProceed) return state;

  const nextNode = STORY_NODE_MAP[node.nextNodeId];
  if (!nextNode) return state;

  return {
    ...state,
    currentNodeId: nextNode.id,
    transcript: appendTranscript(state, nextNode),
    activeFlashback:
      nextNode.kind === 'dialogue' ? nextNode.flashback ?? null : null,
  };
}

export function selectChoice(state: GameState, choiceId: string): GameState {
  const node = getCurrentNode(state);
  if (node.kind !== 'choice') return state;

  const chosen = node.choices.find((c) => c.id === choiceId);
  if (!chosen) return state;

  const nextNode = STORY_NODE_MAP[chosen.nextNodeId];
  if (!nextNode) return state;

  const nextAffinities: Record<EmotionalTone, number> = {
    ...state.affinities,
    [chosen.tone]: (state.affinities[chosen.tone] ?? 0) + 1,
  };

  const nextTranscript = [
    ...state.transcript,
    {
      nodeId: `${node.id}:${chosen.id}`,
      speaker: 'Your Choice',
      text: chosen.label,
      isChoice: true,
    },
  ];

  const finalTranscript =
    nextNode.kind === 'dialogue'
      ? [
          ...nextTranscript,
          {
            nodeId: nextNode.id,
            speaker: nextNode.speaker,
            text: nextNode.text,
          },
        ]
      : nextTranscript;

  return {
    ...state,
    currentNodeId: nextNode.id,
    affinities: nextAffinities,
    choicesMade: {
      ...state.choicesMade,
      [node.id]: chosen.id,
    },
    transcript: finalTranscript,
    activeFlashback:
      nextNode.kind === 'dialogue' ? nextNode.flashback ?? null : null,
  };
}

export function toggleReconstructionItem(
  state: GameState,
  itemId: string
): GameState {
  const node = getCurrentNode(state);
  if (node.kind !== 'reconstruct') return state;

  const valid = node.items.some((i) => i.id === itemId);
  if (!valid) return state;

  if (state.reconstructedIds.includes(itemId)) {
    return state;
  }

  return {
    ...state,
    reconstructedIds: [...state.reconstructedIds, itemId],
  };
}

export function completeReconstruction(state: GameState): GameState {
  const node = getCurrentNode(state);
  if (node.kind !== 'reconstruct') return state;

  const allDone = node.items.every((item) =>
    state.reconstructedIds.includes(item.id)
  );
  if (!allDone) return state;

  const nextNode = STORY_NODE_MAP[node.nextNodeId];
  if (!nextNode) return state;

  return {
    ...state,
    currentNodeId: nextNode.id,
    transcript: appendTranscript(state, nextNode),
    activeFlashback:
      nextNode.kind === 'dialogue' ? nextNode.flashback ?? null : null,
  };
}

export function clearActiveFlashback(state: GameState): GameState {
  if (!state.activeFlashback) return state;
  return {
    ...state,
    activeFlashback: null,
  };
}

export function getDominantTone(state: GameState): EmotionalTone {
  const { holding, speaking, quiet } = state.affinities;
  if (speaking >= holding && speaking >= quiet) return 'speaking';
  if (holding >= speaking && holding >= quiet) return 'holding';
  return 'quiet';
}

export function mergeArchiveWithEnding(
  archive: ArchiveState,
  state: GameState,
  endingId: EndingId
): ArchiveState {
  const unlockedEndings = archive.unlockedEndings.includes(endingId)
    ? archive.unlockedEndings
    : [...archive.unlockedEndings, endingId];

  const clueSet = new Set([...archive.discoveredClues, ...state.discoveredClues]);

  return {
    unlockedEndings,
    discoveredClues: Array.from(clueSet),
    playthroughs: archive.playthroughs + 1,
  };
}

export function mergeArchiveWithClues(
  archive: ArchiveState,
  discoveredClues: string[]
): ArchiveState {
  const clueSet = new Set([...archive.discoveredClues, ...discoveredClues]);
  if (clueSet.size === archive.discoveredClues.length) return archive;
  return {
    ...archive,
    discoveredClues: Array.from(clueSet),
  };
}

export function serializeSave(state: GameState): string {
  return JSON.stringify(state);
}

export function deserializeSave(raw: string | null): GameState | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<GameState>;
    if (
      !parsed ||
      typeof parsed.currentNodeId !== 'string' ||
      !STORY_NODE_MAP[parsed.currentNodeId] ||
      !Array.isArray(parsed.discoveredClues)
    ) {
      return null;
    }
    return {
      currentNodeId: parsed.currentNodeId,
      discoveredClues: parsed.discoveredClues.filter(
        (id): id is string => typeof id === 'string' && Boolean(CLUE_HOTSPOTS[id])
      ),
      reconstructedIds: Array.isArray(parsed.reconstructedIds)
        ? parsed.reconstructedIds.filter((id): id is string => typeof id === 'string')
        : [],
      affinities: {
        holding: Number(parsed.affinities?.holding) || 0,
        speaking: Number(parsed.affinities?.speaking) || 0,
        quiet: Number(parsed.affinities?.quiet) || 0,
      },
      choicesMade:
        parsed.choicesMade && typeof parsed.choicesMade === 'object'
          ? parsed.choicesMade
          : {},
      transcript: Array.isArray(parsed.transcript) ? parsed.transcript : [],
      activeFlashback: null,
      startedAt: Number(parsed.startedAt) || Date.now(),
    };
  } catch {
    return null;
  }
}

export function deserializeArchive(raw: string | null): ArchiveState {
  if (!raw) return createEmptyArchive();
  try {
    const parsed = JSON.parse(raw) as Partial<ArchiveState>;
    return {
      unlockedEndings: Array.isArray(parsed.unlockedEndings)
        ? parsed.unlockedEndings.filter((id): id is EndingId =>
            ALL_ENDING_IDS.includes(id as EndingId)
          )
        : [],
      discoveredClues: Array.isArray(parsed.discoveredClues)
        ? parsed.discoveredClues.filter(
            (id): id is string => typeof id === 'string' && Boolean(CLUE_HOTSPOTS[id])
          )
        : [],
      playthroughs: Math.max(0, Math.floor(Number(parsed.playthroughs) || 0)),
    };
  } catch {
    return createEmptyArchive();
  }
}

export function getStoryStats(state: GameState) {
  const node = getCurrentNode(state);
  return {
    act: node.act,
    totalActs: 5,
    cluesFound: state.discoveredClues.length,
    totalClues: ALL_CLUE_IDS.length,
    linesRead: state.transcript.length,
  };
}

/**
 * Generates a clean, ready-to-import Godot 4 JSON story pack so players/creators
 * can load the full narrative graph, clues, and endings directly into Godot 4 (Windows/Linux/macOS/Android).
 */
export function buildGodotExportPayload() {
  return {
    format: 'still_you_godot4_story_v1',
    godot_min_version: '4.3',
    title: 'still, you',
    palette: {
      ink_black: '#0C0B0C',
      paper_white: '#F6F3EE',
      crimson: '#B91C22',
    },
    start_node: START_NODE_ID,
    clues: Object.values(CLUE_HOTSPOTS),
    reconstruction_items: RECONSTRUCTION_ITEMS,
    nodes: ALL_STORY_NODES,
    gdscript_loader_hint:
      'Load this file in Godot 4 with JSON.parse_string(FileAccess.get_file_as_string("res://story_data.json")) and drive a Control/RichTextLabel typewriter node.',
  };
}
