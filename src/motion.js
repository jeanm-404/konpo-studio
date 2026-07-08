// Motion tokens, read from konpo-brain/motion.md — same brain-as-data pattern as
// everything else. Durations and curves resolve to names here so a render never
// hand-types them (MOT-01 / MOT-02). Used by the Studio's Play preview.
import motionMd from '../konpo-brain/motion.md?raw'
import { parseBlocks } from './voiceBlocks.js'

const blocks = parseBlocks(motionMd)
const durScale = blocks['motion.duration']?.data?.scale || {}
const ease = blocks['motion.easing']?.data || {}
const stagger = blocks['motion.reveals']?.data?.stagger || {}

// easing entries are { curve, aka, use } objects; pull the curve string
const curveOf = (e) => (e && typeof e === 'object' ? e.curve : typeof e === 'string' ? e : null)

export const MOTION = {
  duration: {
    beat: durScale.beat ?? 200,
    base: durScale.base ?? 400,
    reveal: durScale.reveal ?? 640,
    hold: durScale.hold ?? 1000,
  },
  easing: {
    standard: curveOf(ease.standard) || 'cubic-bezier(0.40, 0.00, 0.20, 1.00)',
    transition: curveOf(ease.transition) || 'cubic-bezier(0.80, 0.00, 0.20, 1.00)',
    exit: curveOf(ease.exit) || 'cubic-bezier(0.80, 0.00, 0.40, 1.00)',
    signature: curveOf(ease.signature) || 'cubic-bezier(0.165, 0.84, 0.44, 1.00)',
  },
  stagger: {
    step: stagger.step ?? 80,          // ms per element (grouped above group_above)
    groupAbove: stagger.group_above ?? 12,
  },
}

export const REDUCED =
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches
