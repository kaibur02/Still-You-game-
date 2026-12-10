export type GameScreen = 'title' | 'playing' | 'paused' | 'ending';

export type SceneId =
  | 'title'
  | 'kitchen'
  | 'hallway'
  | 'bedroom'
  | 'porch'
  | 'greenhouse'
  | 'overpass'
  | 'memory_red'
  | 'pier'
  | 'hospital'
  | 'ending_dawn';

export type AudioMood =
  | 'title'
  | 'kitchen'
  | 'hallway'
  | 'bedroom'
  | 'porch'
  | 'greenhouse'
  | 'memory_red'
  | 'pier'
  | 'hospital'
  | 'dawn';

export type SoundEffectId =
  | 'chair_scrape'
  | 'door_latch'
  | 'floorboard_creak'
  | 'water_pour'
  | 'tape_click'
  | 'tape_beep'
  | 'watch_tick'
  | 'wardrobe_creak'
  | 'porch_rain_step'
  | 'rain_glass'
  | 'pot_shatter'
  | 'thunder_strike'
  | 'brakes_screech'
  | 'hospital_monitor'
  | 'heartbeat'
  | 'curtain_breeze';

export interface SoundEffectCue {
  id: SoundEffectId;
  /** Optional word/phrase in the dialogue text where the sound triggers as typewriter reaches it */
  triggerWord?: string;
}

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
  /** Explore node to return to if the player exits clue focus early */
  returnExploreNodeId: string;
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
  /** When set, camera zooms directly into this clue/object in close-up focus */
  focusClueId?: string;
  /** Timed sound effects synchronized to specific words or node entry */
  sfxCues?: SoundEffectCue[];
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
  proceedSfx?: SoundEffectId;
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
