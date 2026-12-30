import type { GuidedStep, ModelAssumption, VivaQuestion } from '../../../core/types/experiment'

export const PHOTO_GUIDED_STEPS: GuidedStep[] = [
  {
    id: 'explore-blue',
    title: 'Observe Photoelectron Emission (Blue Light)',
    instruction:
      'Start with Blue light (ν = 7.406 × 10¹⁴ Hz) at positive collector voltage (+0.50 V). Notice photons striking the cathode and electrons flowing to the anode.',
    hint: 'Blue has the highest frequency among the four sources, giving the largest Kmax and highest stopping potential.',
    recommendedAction: 'Set Blue (+0.50 V)',
  },
  {
    id: 'find-stopping',
    title: 'Apply Retarding Voltage to Find Vs',
    instruction:
      'Make Collector Voltage negative until the microammeter reads exactly 0.00 µA (try Set to Stopping Potential). Observe electrons being repelled back to the cathode.',
    hint: 'Try changing Light Intensity while stopped — Vs stays identical even though saturation current scales with intensity!',
    recommendedAction: 'Find Vs for Active Colour',
  },
  {
    id: 'record-one',
    title: 'Record Stopping Potential',
    instruction:
      'Click Record Stopping Potential (Simulated) to save the colour, exact frequency, retarding voltage, Vs, and calculated h in the Observation Table.',
    hint: 'Repeat for Green (6.00×10¹⁴ Hz), Orange (5.26×10¹⁴ Hz), and Red (4.68×10¹⁴ Hz).',
    recommendedAction: 'Record Active Colour',
  },
  {
    id: 'record-all-four',
    title: 'Complete All Four Colours',
    instruction:
      'Record stopping potentials for all four default frequencies (Blue, Green, Orange, Red) or click Record All 4 Colours.',
    hint: 'Check Observation Table to edit any reading or add your own real laboratory measurements separately.',
    recommendedAction: 'Record All 4 Colours',
  },
  {
    id: 'verify-h',
    title: "Plot Vs vs ν & Calculate Planck's Constant",
    instruction:
      'Open Graph & Analysis to inspect the straight-line slope, compute h = e × slope, verify % error against CODATA h, and review the 13-part record.',
    hint: 'Switch to Free Mode to try Potassium (2.29 eV) or Sodium (2.36 eV) cathodes and see Red/Orange fall below threshold!',
    recommendedAction: 'Open Graph & Analysis',
  },
]

export const PHOTO_MODEL_ASSUMPTIONS: ModelAssumption[] = [
  {
    id: 'exact-frequencies',
    title: 'Exact Specified Experimental Frequencies',
    statement:
      'Uses Blue (7.406×10¹⁴ Hz), Green (6.00×10¹⁴ Hz), Orange (5.26×10¹⁴ Hz), and Red (4.68×10¹⁴ Hz) identically without rounding or shifting.',
    impact: 'Every plotted point and regression calculation uses these exact frequencies.',
  },
  {
    id: 'cathode-work-function',
    title: 'Assumed Photocathode Work Function (φ = 1.65 eV)',
    statement:
      'Models an S-1 / Cs–O–Ag red-sensitive coated photocell (φ = 1.65 eV, ν₀ = 3.99×10¹⁴ Hz) so all four supplied colours produce clean measurable stopping potentials (0.29–1.41 V).',
    impact: 'Explicitly disclosed here; Free Mode allows switching to K (2.29 eV) or Na (2.36 eV) to see threshold cutoff.',
  },
  {
    id: 'intensity-invariance',
    title: 'Intensity Scales Current, Not Vs',
    statement:
      'Relative light intensity (20–100%) scales saturation photocurrent linearly (I_sat = 12 µA × intensity) while leaving Kmax and Vs strictly invariant.',
    impact: 'Matches Einstein’s photon picture where each photon transfers hν independently.',
  },
  {
    id: 'no-reverse-leakage',
    title: 'Ideal Vacuum & Zero Dark Current',
    statement:
      'Assumes zero anode reverse photoemission, zero glass leakage current, and zero thermal dark current at room temperature, so photocurrent reaches 0.00 µA sharply at −Vs.',
    impact: 'Eliminates ambiguous tail currents in real undergraduate photocells.',
  },
  {
    id: 'meter-resolution',
    title: 'Deterministic DMM Quantization (Zero Noise)',
    statement:
      'Voltmeter reads to ±0.01 V and microammeter to ±0.01 µA with zero synthetic random noise. Experimental h is computed solely by OLS slope e × (ΔVs/Δν).',
    impact: 'Small residual % error (~0.2–0.8%) arises honestly from discrete 0.01 V voltmeter rounding.',
  },
  {
    id: 'codata-reference-only',
    title: 'Accepted h Used Only for Validation',
    statement:
      'CODATA h = 6.62607015×10⁻³⁴ J·s is never displayed as the experimental result. Result comes strictly from recorded Simulated or User Entered observations.',
    impact: 'Editing or entering custom lab readings immediately updates h, φ, ν₀, and % error.',
  },
]

export const PHOTO_VIVA_QUESTIONS: VivaQuestion[] = [
  {
    id: 'pc-1',
    concept: 'Photoelectric Effect',
    difficulty: 'Core',
    question: 'What is the photoelectric effect?',
    answer:
      'The photoelectric effect is the emission of electrons (called photoelectrons) from a clean metal or photosensitive surface when electromagnetic radiation of frequency equal to or greater than its threshold frequency strikes it.',
  },
  {
    id: 'pc-2',
    concept: 'Threshold Frequency',
    difficulty: 'Core',
    question: 'Define threshold frequency (ν₀) and work function (φ).',
    answer:
      'Work function φ is the minimum energy required to liberate an electron from the photocathode surface. Threshold frequency ν₀ = φ / h is the minimum frequency of incident light capable of causing photoelectric emission.',
  },
  {
    id: 'pc-3',
    concept: 'Stopping Potential',
    difficulty: 'Core',
    question: 'What is stopping potential (Vs)?',
    answer:
      'Stopping potential is the minimum negative (retarding) potential applied to the collector anode relative to the cathode that just stops even the most energetic photoelectrons, reducing the photocurrent to zero (Kmax = eVs).',
  },
  {
    id: 'pc-4',
    concept: 'Einstein Equation',
    difficulty: 'Core',
    question: "Write Einstein's photoelectric equation and show how it gives a straight-line graph.",
    answer:
      'Einstein’s equation is hν = φ + Kmax. Substituting Kmax = eVs yields Vs = (h/e)ν − φ/e. Comparing with y = mx + c, plotting Vs vs ν produces a straight line of slope m = h/e and y-intercept c = −φ/e.',
  },
  {
    id: 'pc-5',
    concept: 'Intensity vs Frequency',
    difficulty: 'Core',
    question: 'How does increasing light intensity affect photocurrent and stopping potential?',
    answer:
      'Increasing intensity increases the number of incident photons per second, so more electrons are emitted and photocurrent rises proportionally. However, the energy per photon (hν) is unchanged, so Kmax and stopping potential Vs remain strictly constant.',
  },
  {
    id: 'pc-6',
    concept: 'Slope Calculation',
    difficulty: 'Core',
    question: "How is Planck's constant h calculated from the Vs vs ν graph?",
    answer:
      'Calculate the slope m = ΔVs / Δν (in V·s = J·s/C) of the best-fit straight line. Then multiply by elementary charge e = 1.602176634 × 10⁻¹⁹ C to obtain h = e × slope (in J·s).',
  },
  {
    id: 'pc-7',
    concept: 'Below Threshold',
    difficulty: 'Conceptual',
    question: 'If light is below threshold frequency, can increasing its brightness produce photoelectrons?',
    answer:
      'No. In the quantum photon model, each electron absorbs a single photon. If hν < φ, no individual photon has enough energy to eject an electron regardless of intensity or exposure duration.',
  },
  {
    id: 'pc-8',
    concept: 'Wave Theory Failure',
    difficulty: 'Intermediate',
    question: 'Why did classical wave theory fail to explain the photoelectric effect?',
    answer:
      'Classical wave theory predicted that higher intensity should increase electron kinetic energy, that any frequency should eventually eject electrons given enough time, and that there should be a measurable time lag. Experiments contradicted all three predictions.',
  },
  {
    id: 'pc-9',
    concept: 'Unit Verification',
    difficulty: 'Intermediate',
    question: "Prove dimensionally that e × (ΔVs / Δν) has the units of Planck's constant (J·s).",
    answer:
      'Charge e is in C, potential Vs is in V = J/C, and frequency ν is in Hz = s⁻¹. Thus C × (J/C) / s⁻¹ = J·s, the exact SI unit of Planck’s constant and angular momentum.',
  },
  {
    id: 'pc-10',
    concept: 'Work Function',
    difficulty: 'Intermediate',
    question: 'If you change the photocathode material, how does the Vs vs ν graph change?',
    answer:
      'The slope h/e remains strictly identical because both h and e are universal constants. Only the y-intercept (−φ/e) and x-intercept (ν₀ = φ/h) shift to parallel lines for different cathode metals.',
  },
]
