import { ACT_1_NODES } from './acts/act1';
import { ACT_2_NODES } from './acts/act2';
import { ACT_3_NODES } from './acts/act3';
import { ACT_4_AND_5_NODES } from './acts/act4And5';
import type { EndingId, EndingNode, StoryNode } from './types';

export const START_NODE_ID = 'act1_intro_1';

export const ALL_STORY_NODES: StoryNode[] = [
  ...ACT_1_NODES,
  ...ACT_2_NODES,
  ...ACT_3_NODES,
  ...ACT_4_AND_5_NODES,
];

export const STORY_NODE_MAP: Record<string, StoryNode> = Object.fromEntries(
  ALL_STORY_NODES.map((node) => [node.id, node])
);

export const ENDING_NODES: Record<EndingId, EndingNode> = {
  ending_morning: STORY_NODE_MAP['ending_morning'] as EndingNode,
  ending_table: STORY_NODE_MAP['ending_table'] as EndingNode,
  ending_white: STORY_NODE_MAP['ending_white'] as EndingNode,
};

export const ALL_ENDING_IDS: EndingId[] = [
  'ending_morning',
  'ending_table',
  'ending_white',
];
