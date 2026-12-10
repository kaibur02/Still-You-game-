import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BASE_ROOM_SCALE,
  CLUE_FOCUS_SCALE,
  computeCameraTransform,
  findSfxTriggerCharIndex,
} from './camera';
import {
  advanceDialogue,
  buildGodotExportPayload,
  completeReconstruction,
  createEmptyArchive,
  createInitialGameState,
  deserializeArchive,
  deserializeSave,
  exitClueFocus,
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
  assert.ok(ALL_STORY_NODES.length >= 115, 'Story should contain 115+ rich narrative nodes');

  for (const node of ALL_STORY_NODES) {
    if (node.kind === 'dialogue' || node.kind === 'explore' || node.kind === 'reconstruct') {
      assert.ok(
        STORY_NODE_MAP[node.nextNodeId],
        `Node ${node.id} references missing nextNodeId: ${node.nextNodeId}`
      );
    }
    if (node.kind === 'dialogue' && node.focusClueId) {
      assert.ok(
        CLUE_HOTSPOTS[node.focusClueId],
        `Node ${node.id} references missing focusClueId: ${node.focusClueId}`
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
        assert.ok(
          STORY_NODE_MAP[clue.returnExploreNodeId],
          `Clue ${hid} references missing returnExploreNodeId ${clue.returnExploreNodeId}`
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

  while (steps < 500) {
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

test('full playthrough discovers all 11 clues across all rooms and reaches all 3 distinct endings', () => {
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
      'Inspecting every hotspot should collect all 11 clues'
    );
    assert.equal(finalState.reconstructedIds.length, 3);
  }

  for (const endingId of ALL_ENDING_IDS) {
    assert.ok(reachedEndings.has(endingId), `Ending ${endingId} must be reachable`);
  }
});

test('inspecting a clue enters zoom focus and exitClueFocus returns to the room immediately', () => {
  let state = createInitialGameState(1000);
  while (getCurrentNode(state).kind !== 'explore') {
    state = advanceDialogue(state);
  }
  const exploreId = state.currentNodeId;
  state = inspectClue(state, 'clue_mugs');

  const focusedNode = getCurrentNode(state);
  assert.equal(focusedNode.kind, 'dialogue');
  if (focusedNode.kind === 'dialogue') {
    assert.equal(focusedNode.focusClueId, 'clue_mugs');
  }

  const returned = exitClueFocus(state);
  assert.equal(returned.currentNodeId, exploreId);
});

test('camera parallax pans right on right mouse movement and clue zoom stays within safe bounds', () => {
  const center = computeCameraTransform(0, 0, null);
  assert.equal(center.scale, BASE_ROOM_SCALE);
  assert.equal(center.translateXPercent, 0);

  // Moving mouse right (+1) shifts image left (< 0) to reveal right-edge scenery without exposing borders
  const rightPan = computeCameraTransform(1, 0, null);
  assert.ok(rightPan.translateXPercent < 0, 'Right cursor movement should pan camera right');
  const maxBaseShift = (BASE_ROOM_SCALE - 1) * 50;
  assert.ok(Math.abs(rightPan.translateXPercent) <= maxBaseShift);

  // Every clue focus transform zooms smoothly and clamps within safe overscan margins
  const maxFocusShift = (CLUE_FOCUS_SCALE - 1) * 50;
  for (const clue of Object.values(CLUE_HOTSPOTS)) {
    const focused = computeCameraTransform(0.5, -0.5, {
      xPercent: clue.xPercent,
      yPercent: clue.yPercent,
    });
    assert.equal(focused.scale, CLUE_FOCUS_SCALE);
    assert.ok(Math.abs(focused.translateXPercent) <= maxFocusShift + 0.001);
    assert.ok(Math.abs(focused.translateYPercent) <= maxFocusShift + 0.001);
  }
});

test('word-synced SFX helper locates trigger words accurately', () => {
  const line = 'A thunderclap rolls low over the glass roof.';
  const idx = findSfxTriggerCharIndex(line, 'thunderclap');
  assert.ok(idx > 2 && idx < 15, 'Should trigger right as thunderclap is typed');
  assert.equal(findSfxTriggerCharIndex(line, undefined), 0);
});

test('save serialization, archive merging, and Godot 4 export remain intact', () => {
  const state = playThroughWithChoiceIndex(0);
  const raw = serializeSave(state);
  const restored = deserializeSave(raw);
  assert.ok(restored);
  assert.equal(restored.currentNodeId, state.currentNodeId);
  assert.equal(restored.discoveredClues.length, ALL_CLUE_IDS.length);

  assert.equal(deserializeSave('{not valid json'), null);

  let archive = createEmptyArchive();
  archive = mergeArchiveWithEnding(archive, state, 'ending_morning');
  const parsedArchive = deserializeArchive(JSON.stringify(archive));
  assert.equal(parsedArchive.unlockedEndings.length, 1);
  assert.equal(parsedArchive.discoveredClues.length, ALL_CLUE_IDS.length);

  const payload = buildGodotExportPayload();
  assert.equal(payload.clues.length, ALL_CLUE_IDS.length);
  assert.equal(payload.nodes.length, ALL_STORY_NODES.length);
});
