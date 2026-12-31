import type { GuidedStep, ModelAssumption, VivaQuestion } from '../../../core/types/experiment'

export const POLARIMETER_GUIDED_STEPS: GuidedStep[] = [
  {
    id: 'water-zero',
    title: 'Record Distilled Water Zero Reading (θ₀)',
    instruction:
      'Keep concentration at c = 0.00 g/cm³ (distilled water). Rotate the analyzer until both halves of the half-shade eyepiece appear equally dark, then record θ₀.',
    recommendedAction: 'Set Water & Align Zero',
    hint: 'Always match the equal-darkness position—not equal brightness, which is 90° away and much less sensitive.',
  },
  {
    id: 'sweep-conc',
    title: 'Measure Sugar Solutions (0→0.25 g/cm³)',
    instruction:
      'Increase sugar concentration in 0.05 g/cm³ steps, re-align the half-shade halves for each solution, or run the 6-point sweep to tabulate θ = θ_s − θ₀.',
    recommendedAction: 'Run 6-Point Conc. Sweep',
    hint: 'For dextrorotatory sucrose (+66.5°), higher concentration shifts the dark match clockwise.',
  },
  {
    id: 'analyze-slope',
    title: 'Extract Specific Rotation S',
    instruction:
      'Open Graph & Analysis to verify the straight-line Biot law relation θ = (S · l) c and read S = slope / l.',
    recommendedAction: 'Open Graph & Analysis',
    hint: 'Remember to express polarimeter tube length l in decimetres (20 cm = 2.00 dm)!',
  },
  {
    id: 'try-fructose',
    title: 'Compare Dextro vs Levo Solutions',
    instruction:
      'Switch to D-Fructose (−92.4°) or enable Free Mode to see how a levorotatory solution rotates polarization in the opposite direction.',
    hint: 'Chiral molecules rotate light clockwise (+) or counter-clockwise (−) depending on molecular handedness.',
  },
]

export const POLARIMETER_MODEL_ASSUMPTIONS: ModelAssumption[] = [
  {
    id: 'biot-linear',
    title: "Linear Biot's Law",
    statement: 'Optical rotation follows θ = S · l · c exactly across 0.00–0.30 g/cm³ with constant S.',
    impact: 'Neglects very slight nonlinear solute–solute effects at high concentrations.',
  },
  {
    id: 'sodium-d-line',
    title: 'Monochromatic Sodium D-Line (589.3 nm)',
    statement: 'Assumes pure 589.3 nm illumination at 20–25 °C with standard textbook reference values.',
    impact: 'Real specific rotation changes with wavelength (rotatory dispersion) and temperature.',
  },
  {
    id: 'half-shade-malus',
    title: 'Ideal Malus-Law Half-Shade Plate',
    statement: 'Both semicircular halves obey I₁ = sin²(Δφ − δ/2) and I₂ = sin²(Δφ + δ/2) with δ = 6°.',
    impact: 'Equal darkness occurs sharply at Δφ = 0° (I₁ = I₂ ≈ 0.27%).',
  },
  {
    id: 'vernier-resolution',
    title: 'Vernier Least Count (0.1°)',
    statement: 'Analyzer readings are deterministically quantized to 0.1° (6 arc-minutes) with zero random noise.',
    impact: 'Matches a standard undergraduate Laurent half-shade polarimeter scale.',
  },
  {
    id: 'zero-drift',
    title: 'Stable Zero Reading & Bubble-Free Tube',
    statement: 'Distilled water zero θ₀ stays constant and no air bubbles obstruct the optical axis.',
    impact: 'Ensures net rotation θ = θ_s − θ₀ accurately isolates optical activity.',
  },
  {
    id: 'ideal-dilution',
    title: 'Volume-Additive Concentration (g/cm³)',
    statement: 'Concentration c = mass / solution volume is treated as exact in g/cm³ (= g/mL).',
    impact: 'Keeps unit conversions clean: l in dm, c in g/cm³, θ in degrees.',
  },
]

export const POLARIMETER_VIVA_QUESTIONS: VivaQuestion[] = [
  {
    id: 'pol-v1',
    concept: 'Polarization',
    difficulty: 'Core',
    question: 'What is plane-polarized light?',
    answer:
      'Light in which the electric field oscillations are restricted to a single plane perpendicular to the direction of wave propagation.',
  },
  {
    id: 'pol-v2',
    concept: 'Optical Activity',
    difficulty: 'Core',
    question: 'What is an optically active substance?',
    answer:
      'A substance (like sugar solution, quartz, or tartaric acid) that rotates the plane of polarization of plane-polarized light passing through it.',
  },
  {
    id: 'pol-v3',
    concept: 'Definition',
    difficulty: 'Core',
    question: 'Define specific rotation (S) and state its unit.',
    answer:
      'Specific rotation is the optical rotation (in degrees) produced by a 1 dm (10 cm) column of solution having unit concentration (1 g/cm³). Its unit is °·dm⁻¹·(g/cm³)⁻¹.',
  },
  {
    id: 'pol-v4',
    concept: 'Dextro vs Levo',
    difficulty: 'Core',
    question: 'Distinguish between dextrorotatory and levorotatory substances.',
    answer:
      'Dextrorotatory (+) substances rotate the polarization plane clockwise when looking toward the source (e.g. sucrose, glucose). Levorotatory (−) substances rotate it counter-clockwise (e.g. fructose).',
  },
  {
    id: 'pol-v5',
    concept: 'Apparatus',
    difficulty: 'Intermediate',
    question: 'What is the role of the Laurent half-shade device?',
    answer:
      'It splits the field of view into two semicircular halves whose polarization planes differ by a small angle δ. Because the human eye judges equal darkness far more accurately than a single intensity minimum, it boosts reading precision.',
  },
  {
    id: 'pol-v6',
    concept: 'Procedure',
    difficulty: 'Intermediate',
    question: 'Why do we match the equal-darkness position instead of equal brightness?',
    answer:
      'Near equal darkness (crossed analyzer), a tiny rotation produces a large percentage contrast change between the two halves. At equal brightness, contrast sensitivity is poor.',
  },
  {
    id: 'pol-v7',
    concept: 'Light Source',
    difficulty: 'Intermediate',
    question: 'Why is a monochromatic sodium lamp used instead of white light?',
    answer:
      'Optical rotation varies with wavelength (rotatory dispersion). White light splits into colours inside the solution, preventing a clean equal-darkness match.',
  },
  {
    id: 'pol-v8',
    concept: 'Units',
    difficulty: 'Core',
    question: 'Why is tube length converted from 20 cm to 2 dm in S = θ / (l · c)?',
    answer:
      'By convention specific rotation is defined per decimetre (1 dm = 10 cm) and per g/cm³ concentration. Using 20 instead of 2 would underestimate S by a factor of 10!',
  },
  {
    id: 'pol-v9',
    concept: 'Zero Error',
    difficulty: 'Core',
    question: 'Why must we take a reading with distilled water first?',
    answer:
      'Distilled water is optically inactive, so its equal-darkness reading gives the instrument zero θ₀. Subtracting θ₀ cancels any mechanical zero offset of the analyzer scale.',
  },
  {
    id: 'pol-v10',
    concept: 'Precautions',
    difficulty: 'Conceptual',
    question: 'Why should air bubbles be trapped in the bulge of the polarimeter tube?',
    answer:
      'Air bubbles in the light path scatter and refract polarized light, blurring the dividing line and ruining the equal-darkness contrast.',
  },
]
