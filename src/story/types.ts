export type GameScreen = 'title' | 'playing' | 'paused' | 'ending';

export type SceneId =
  | 'title'
  | 'kitchen'
  | 'hallway'
  | 'greenhouse'
  | 'memory_red'
  | 'ending_dawn';

export type AudioMood = 'title' | 'kitchen' | 'hallway' | 'greenhouse' | 'memory_red' | 'dawn';

export type EmotionalTone = 'holding' | 'speaking' | 'quiet';

export type EndingId = 'ending_morning' | 'ending_table' | 'ending_white';

export interface FlashbackCue {
  id: string;
  whisper: string;
  subwhisper?: string;
  intensity: 'subtle' | 'sharp' | 'shattering';
}

export interface ClueHotspot {
  id: string;
  label: string;
  shortTitle: string;
  xPercent: number;
  yPercent: number;
  act: number;
  description: string;
  /** Node ID triggered when player inspects this hotspot */
  inspectNodeId: string;
  /** Symbolic clue summary stored in the Memory Archive */
  archiveSummary: string;
  symbolTag: string;
}

export interface ChoiceOption {
  id: string;
  label: string;
  tone: EmotionalTone;
  nextNodeId: string;
}

export interface ReconstructionItem {
  id: string;
  clueId: string;
  title: string;
  prompt: string;
  truthLine: string;
  symbol: string;
}

export interface DialogueNode {
  id: string;
  kind: 'dialogue';
  act: number;
  actTitle: string;
  scene: SceneId;
  mood: AudioMood;
  speaker?: string;
  text: string;
  italic?: boolean;
  crimsonEmphasis?: boolean;
  flashback?: FlashbackCue;
  nextNodeId: string;
}

export interface ExploreNode {
  id: string;
  kind: 'explore';
  act: number;
  actTitle: string;
  scene: SceneId;
  mood: AudioMood;
  prompt: string;
  hotspotIds: string[];
  minCluesToProceed: number;
  proceedLabel: string;
  nextNodeId: string;
}

export interface ChoiceNode {
  id: string;
  kind: 'choice';
  act: number;
  actTitle: string;
  scene: SceneId;
  mood: AudioMood;
  speaker?: string;
  prompt: string;
  choices: ChoiceOption[];
}

export interface ReconstructNode {
  id: string;
  kind: 'reconstruct';
  act: number;
  actTitle: string;
  scene: SceneId;
  mood: AudioMood;
  prompt: string;
  items: ReconstructionItem[];
  nextNodeId: string;
}

export interface EndingNode {
  id: string;
  kind: 'ending';
  act: number;
  actTitle: string;
  scene: SceneId;
  mood: AudioMood;
  endingId: EndingId;
  endingNumber: string;
  endingTitle: string;
  subtitle: string;
  epilogueLines: string[];
  visualFilter: 'dawn' | 'crimson_dusk' | 'bleached_white';
}

export type StoryNode =
  | DialogueNode
  | ExploreNode
  | ChoiceNode
  | ReconstructNode
  | EndingNode;

export interface TranscriptEntry {
  nodeId: string;
  speaker?: string;
  text: string;
  isChoice?: boolean;
}

export interface GameState {
  currentNodeId: string;
  discoveredClues: string[];
  reconstructedIds: string[];
  affinities: Record<EmotionalTone, number>;
  choicesMade: Record<string, string>;
  transcript: TranscriptEntry[];
  activeFlashback: FlashbackCue | null;
  startedAt: number;
}

export interface ArchiveState {
  unlockedEndings: EndingId[];
  discoveredClues: string[];
  playthroughs: number;
}
