import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceDialogue,
  buildGodotExportPayload,
  completeReconstruction,
  createEmptyArchive,
  createInitialGameState,
  deserializeArchive,
  deserializeSave,
  getCurrentNode,
  getExploreProgress,
  inspectClue,
  mergeArchiveWithEnding,
  proceedFromExplore,
  selectChoice,
  serializeSave,
  toggleReconstructionItem,
} from './engine';
import { ALL_CLUE_IDS, CLUE_HOTSPOTS } from './clues';
import { ALL_ENDING_IDS, ALL_STORY_NODES, STORY_NODE_MAP } from './script';
import type { EndingId, GameState } from './types';

test('every story node references valid target node IDs with zero dead links', () => {
  assert.ok(ALL_STORY_NODES.length >= 100, 'Story should contain 100+ rich narrative nodes for 20-30 min pacing');

  for (const node of ALL_STORY_NODES) {
    if (node.kind === 'dialogue' || node.kind === 'explore' || node.kind === 'reconstruct') {
      assert.ok(
        STORY_NODE_MAP[node.nextNodeId],
        `Node ${node.id} references missing nextNodeId: ${node.nextNodeId}`
      );
    }
    if (node.kind === 'explore') {
      for (const hid of node.hotspotIds) {
        const clue = CLUE_HOTSPOTS[hid];
        assert.ok(clue, `Explore node ${node.id} references missing clue ${hid}`);
        assert.ok(
          STORY_NODE_MAP[clue.inspectNodeId],
          `Clue ${hid} references missing inspectNodeId ${clue.inspectNodeId}`
        );
      }
    }
    if (node.kind === 'choice') {
      assert.ok(node.choices.length >= 2, `Choice node ${node.id} must have >= 2 choices`);
      for (const choice of node.choices) {
        assert.ok(
          STORY_NODE_MAP[choice.nextNodeId],
          `Choice ${choice.id} references missing nextNodeId ${choice.nextNodeId}`
        );
      }
    }
  }
});

function playThroughWithChoiceIndex(choiceIndex: number): GameState {
  let state = createInitialGameState(1000);
  let steps = 0;

  while (steps < 400) {
    steps += 1;
    const node = getCurrentNode(state);
    if (node.kind === 'ending') {
      return state;
    }
    if (node.kind === 'dialogue') {
      state = advanceDialogue(state);
      continue;
    }
    if (node.kind === 'explore') {
      // Inspect any unvisited hotspot in this room first
      const unvisited = node.hotspotIds.find((id) => !state.discoveredClues.includes(id));
      if (unvisited) {
        state = inspectClue(state, unvisited);
      } else {
        const progress = getExploreProgress(state, node);
        assert.equal(progress.canProceed, true);
        state = proceedFromExplore(state);
      }
      continue;
    }
    if (node.kind === 'choice') {
      const picked = node.choices[Math.min(choiceIndex, node.choices.length - 1)];
      state = selectChoice(state, picked.id);
      continue;
    }
    if (node.kind === 'reconstruct') {
      for (const item of node.items) {
        state = toggleReconstructionItem(state, item.id);
      }
      state = completeReconstruction(state);
      continue;
    }
  }

  assert.fail('Playthrough exceeded max steps without reaching an ending');
}

test('full playthrough discovers all 9 clues and reaches all 3 distinct endings', () => {
  const reachedEndings = new Set<EndingId>();

  for (let branch = 0; branch < 3; branch += 1) {
    const finalState = playThroughWithChoiceIndex(branch);
    const endingNode = getCurrentNode(finalState);
    assert.equal(endingNode.kind, 'ending');
    if (endingNode.kind === 'ending') {
      reachedEndings.add(endingNode.endingId);
    }
    assert.equal(
      finalState.discoveredClues.length,
      ALL_CLUE_IDS.length,
      'Inspecting every hotspot should collect all 9 clues'
    );
    assert.equal(finalState.reconstructedIds.length, 3);
  }

  for (const endingId of ALL_ENDING_IDS) {
    assert.ok(reachedEndings.has(endingId), `Ending ${endingId} must be reachable`);
  }
});

test('exploration gates progression until minimum clues are inspected', () => {
  let state = createInitialGameState(1000);
  while (getCurrentNode(state).kind !== 'explore') {
    state = advanceDialogue(state);
  }
  const exploreNode = getCurrentNode(state);
  assert.equal(exploreNode.kind, 'explore');

  // Cannot proceed with 0 clues
  const blocked = proceedFromExplore(state);
  assert.equal(blocked.currentNodeId, state.currentNodeId);

  // Inspect first clue
  state = inspectClue(state, 'clue_mugs');
  assert.equal(state.discoveredClues.includes('clue_mugs'), true);
});

test('save serialization and archive merging handle valid and corrupt payloads safely', () => {
  const state = playThroughWithChoiceIndex(0);
  const raw = serializeSave(state);
  const restored = deserializeSave(raw);
  assert.ok(restored);
  assert.equal(restored.currentNodeId, state.currentNodeId);
  assert.equal(restored.discoveredClues.length, ALL_CLUE_IDS.length);

  assert.equal(deserializeSave('{not valid json'), null);
  assert.equal(deserializeSave(JSON.stringify({ currentNodeId: 'nonexistent' })), null);

  let archive = createEmptyArchive();
  archive = mergeArchiveWithEnding(archive, state, 'ending_morning');
  assert.equal(archive.playthroughs, 1);
  assert.deepEqual(archive.unlockedEndings, ['ending_morning']);

  const parsedArchive = deserializeArchive(JSON.stringify(archive));
  assert.equal(parsedArchive.unlockedEndings.length, 1);
  assert.equal(parsedArchive.discoveredClues.length, ALL_CLUE_IDS.length);
});

test('Godot 4 export payload includes complete nodes, clues, and palette', () => {
  const payload = buildGodotExportPayload();
  assert.equal(payload.format, 'still_you_godot4_story_v1');
  assert.equal(payload.clues.length, ALL_CLUE_IDS.length);
  assert.equal(payload.nodes.length, ALL_STORY_NODES.length);
});
