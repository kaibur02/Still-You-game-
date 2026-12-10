import type { SceneId } from './types';

export interface SceneVisual {
  id: SceneId;
  imageUrl: string;
  alt: string;
  theme: 'light' | 'dark';
  ambientParticles: 'dust' | 'rain' | 'petals' | 'mist';
}

export const SCENE_VISUALS: Record<SceneId, SceneVisual> = {
  title: {
    id: 'title',
    imageUrl: '/src/assets/images/title_bg_1796867488206.jpg',
    alt: 'A hand-drawn ink silhouette of a man facing an empty wooden chair as a crimson scarf drifts through pale mist.',
    theme: 'light',
    ambientParticles: 'mist',
  },
  kitchen: {
    id: 'kitchen',
    imageUrl: '/src/assets/images/scene_kitchen_1796867489586.jpg',
    alt: 'A quiet black-and-white ink kitchen with two chairs, a stopped wall calendar, and two mugs—one tied with a crimson ribbon.',
    theme: 'light',
    ambientParticles: 'dust',
  },
  hallway: {
    id: 'hallway',
    imageUrl: '/src/assets/images/scene_hallway_1796867491196.jpg',
    alt: 'A narrow hand-drawn hallway lined with blank white frames, a cracked mirror, a blinking answering machine, and a red wool coat.',
    theme: 'light',
    ambientParticles: 'mist',
  },
  greenhouse: {
    id: 'greenhouse',
    imageUrl: '/src/assets/images/scene_greenhouse_1796867492984.jpg',
    alt: 'A rain-streaked iron greenhouse filled with empty pots and dried vines, where a single crimson poppy blooms beside an open sketchbook and brass key.',
    theme: 'dark',
    ambientParticles: 'rain',
  },
  memory_red: {
    id: 'memory_red',
    imageUrl: '/src/assets/images/scene_memory_red_1796867492732.jpg',
    alt: 'Pitch-black rain slashed by glaring headlights bleeding into crimson watercolor, with two white chalk hands reaching across the dark among poppy petals.',
    theme: 'dark',
    ambientParticles: 'petals',
  },
  ending_dawn: {
    id: 'ending_dawn',
    imageUrl: '/src/assets/images/scene_ending_dawn_1796867494287.jpg',
    alt: 'An open sunlit window with pale curtains billowing inward, a single crimson poppy in a glass jar beside a folded red scarf.',
    theme: 'light',
    ambientParticles: 'dust',
  },
};
