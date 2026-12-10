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
  bedroom: {
    id: 'bedroom',
    imageUrl: '/src/assets/images/scene_bedroom_1796869970113.jpg',
    alt: 'A quiet dusk bedroom drawn in charcoal ink, with an unmade bed beside an untouched smooth pillow, a stopped wristwatch on the nightstand, and a half-open wardrobe revealing a crimson dress sleeve.',
    theme: 'light',
    ambientParticles: 'dust',
  },
  porch: {
    id: 'porch',
    imageUrl: '/src/assets/images/scene_porch_1796869971389.jpg',
    alt: 'An old wooden back porch in dusk rain lit by a single pale lantern, with a wet gravel path curving into mist and a lone crimson petal on the step.',
    theme: 'dark',
    ambientParticles: 'rain',
  },
  greenhouse: {
    id: 'greenhouse',
    imageUrl: '/src/assets/images/scene_greenhouse_1796867492984.jpg',
    alt: 'A rain-streaked iron greenhouse filled with empty pots and dried vines, where a single crimson poppy blooms beside an open sketchbook and brass key.',
    theme: 'dark',
    ambientParticles: 'rain',
  },
  overpass: {
    id: 'overpass',
    imageUrl: '/src/assets/images/scene_overpass_1796869973244.jpg',
    alt: 'A rain-lashed coastal overpass road at dusk drawn in urgent black ink, oncoming headlights glowing above a bleeding crimson taillight reflection across wet asphalt.',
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
  pier: {
    id: 'pier',
    imageUrl: '/src/assets/images/scene_pier_1796869973928.jpg',
    alt: 'A luminous pale coastal pier stretching over calm charcoal sea, where two ink-drawn figures stand side by side as her crimson scarf whips in the sea wind.',
    theme: 'light',
    ambientParticles: 'mist',
  },
  hospital: {
    id: 'hospital',
    imageUrl: '/src/assets/images/scene_hospital_1796869977228.jpg',
    alt: 'A quiet rain-streaked hospital room at night with neatly folded white sheets, a solitary wooden chair beside the bed, and a faint crimson line fading on the dark monitor.',
    theme: 'dark',
    ambientParticles: 'rain',
  },
  ending_dawn: {
    id: 'ending_dawn',
    imageUrl: '/src/assets/images/scene_ending_dawn_1796867494287.jpg',
    alt: 'An open sunlit window with pale curtains billowing inward, a single crimson poppy in a glass jar beside a folded red scarf.',
    theme: 'light',
    ambientParticles: 'dust',
  },
};
