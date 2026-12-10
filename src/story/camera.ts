export interface CameraFocusTarget {
  xPercent: number;
  yPercent: number;
}

export interface CameraTransform {
  scale: number;
  translateXPercent: number;
  translateYPercent: number;
}

export const BASE_ROOM_SCALE = 1.08;
export const CLUE_FOCUS_SCALE = 2.02;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Computes exact CSS `translate(tx%, ty%) scale(scale)` values with transform-origin 50% 50%.
 * Guarantees the image edges never pull inside the viewport (zero black margins) while:
 * - In normal mode: slightly zoomed in (1.08x) so mouse movement gently pans the camera
 *   in the direction of the cursor (moving mouse right reveals the right edge).
 * - In clue focus mode: zooms directly onto the clue's (xPercent, yPercent) centered
 *   above the dialogue box at (50%, 42%), with a gentle residual mouse breathing offset.
 */
export function computeCameraTransform(
  mouseNormX: number,
  mouseNormY: number,
  focusTarget: CameraFocusTarget | null
): CameraTransform {
  const mx = clamp(mouseNormX, -1, 1);
  const my = clamp(mouseNormY, -1, 1);

  if (!focusTarget) {
    const scale = BASE_ROOM_SCALE;
    const maxShift = (scale - 1) * 50; // 4.0%
    // Moving cursor right (+1) pans camera right -> image shifts left (-tx)
    const translateXPercent = clamp(-mx * (maxShift * 0.85), -maxShift, maxShift) || 0;
    const translateYPercent = clamp(-my * (maxShift * 0.8), -maxShift, maxShift) || 0;
    return { scale, translateXPercent, translateYPercent };
  }

  const scale = CLUE_FOCUS_SCALE;
  const maxShift = (scale - 1) * 50; // 51.0%
  const targetViewportX = 50;
  const targetViewportY = 42; // Rests cleanly in front of player above bottom dialogue panel

  const rawTx = targetViewportX - 50 - (focusTarget.xPercent - 50) * scale - mx * 1.4;
  const rawTy = targetViewportY - 50 - (focusTarget.yPercent - 50) * scale - my * 1.2;

  return {
    scale,
    translateXPercent: clamp(rawTx, -maxShift, maxShift) || 0,
    translateYPercent: clamp(rawTy, -maxShift, maxShift) || 0,
  };
}

/**
 * Finds the character index in `text` at which a word-synced sound effect should fire.
 * Returns 0 if no triggerWord is specified or if the word isn't found.
 */
export function findSfxTriggerCharIndex(text: string, triggerWord?: string): number {
  if (!triggerWord) return 0;
  const idx = text.toLowerCase().indexOf(triggerWord.toLowerCase());
  if (idx < 0) return 0;
  return Math.min(text.length, idx + Math.max(1, Math.floor(triggerWord.length * 0.5)));
}
