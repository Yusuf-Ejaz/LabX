import type { GuidedStep, ModelAssumption, VivaQuestion } from '../../../core/types/experiment'

export const ENERGY_GAP_GUIDED_STEPS: GuidedStep[] = [
  {
    id: 'baseline-30',
    title: 'Record Baseline at 30 °C',
    instruction:
      'Start with the semiconductor sample at room-elevated baseline (30.0 °C / 303.15 K). Verify R = V / I on the digital voltmeter and milliammeter, then record your first point.',
    recommendedAction: 'Record 30 °C Baseline',
    hint: 'At lower temperatures fewer electrons cross the forbidden energy gap, so sample resistance is high.',
  },
  {
    id: 'heat-sweep',
    title: 'Heat Sample & Capture R(T) Sweep',
    instruction:
      'Click Heat to watch temperature rise in real time (and resistance drop), or run the deterministic 30→120 °C sweep to capture 10 clean readings across the silicone-oil bath range.',
    recommendedAction: 'Run 30→120 °C Sweep',
    hint: 'Notice on the Energy-Band Diagram how the density of electron–hole pairs rises with temperature.',
  },
  {
    id: 'check-analysis',
    title: 'Inspect ln(R) vs 1/T & Extract Eg',
    instruction:
      'Switch to Graph & Analysis. The straight-line slope of ln(R) versus 1/T (in K⁻¹) yields the band gap directly using Eg = 2 kB × slope.',
    recommendedAction: 'Open Graph & Analysis',
    hint: 'Always convert Celsius to Kelvin and use natural logarithm ln(R), never log₁₀(R), with this formula.',
  },
  {
    id: 'compare-si',
    title: 'Compare Germanium vs Silicon',
    instruction:
      'Select Silicon (Eg = 1.12 eV) in the controls or switch to Free Mode to observe how a wider energy gap produces a steeper ln(R) vs 1/T slope.',
    hint: 'Silicon has a larger Eg than Germanium, so its room-temperature resistance is dramatically higher.',
  },
]

export const ENERGY_GAP_MODEL_ASSUMPTIONS: ModelAssumption[] = [
  {
    id: 'intrinsic-approx',
    title: 'Idealized Intrinsic Semiconductor Law',
    statement:
      'Simulated readings follow R(T) = R₀ exp[Eg / (2 kB T)], assuming conduction is dominated by thermally generated intrinsic electron–hole pairs.',
    impact: 'Neglects extrinsic (dopant) exhaustion/freeze-out regimes seen in real doped samples.',
  },
  {
    id: 'constant-eg',
    title: 'Temperature-Independent Energy Gap Eg',
    statement:
      'Eg is held constant at its nominal room-temperature model parameter (0.67 eV for Ge, 1.12 eV for Si) over 30–120 °C.',
    impact: 'Real semiconductors shrink slightly in Eg at higher T (Varshni relation, ~0.2–0.5 meV/K).',
  },
  {
    id: 'constant-mobility',
    title: 'Constant Mobility & Pre-Exponential Factor',
    statement:
      'Effective densities of states (Nc, Nv ∝ T³⁄²) and carrier mobility μ(T) are folded into a single constant R₀.',
    impact: 'Over wide spans (30–120 °C) the small power-law T dependence causes minor curvature in real lab plots.',
  },
  {
    id: 'meter-quantization',
    title: 'Consistent Digital Meter Quantization',
    statement:
      'Displayed readings are quantized deterministically to LC = 0.1 °C, 0.01 V, and 0.001 mA (1 µA), with R = V_read / I_read.',
    impact: 'Zero random noise is added; minor ~0.1–0.8% difference from nominal Eg reflects honest digital rounding.',
  },
  {
    id: 'si-constants',
    title: 'Exact 2019 SI Constants',
    statement:
      'Uses kB = 1.380649 × 10⁻²³ J/K and 1 eV = 1.602176634 × 10⁻¹⁹ J exactly for all exponential and unit conversions.',
    impact: 'Ensures J ↔ eV conversion and Eg = 2 kB × slope match textbook precision.',
  },
  {
    id: 'ohmic-low-bias',
    title: 'Low-Bias Ohmic Heating Assumption',
    statement:
      'The regulated DC bias (default 2.00 V) assumes ohmic sample contacts and negligible Joule self-heating inside the oil bath.',
    impact: 'Keeps measured sample temperature equal to thermometer reading T.',
  },
]

export const ENERGY_GAP_VIVA_QUESTIONS: VivaQuestion[] = [
  {
    id: 'eg-v1',
    concept: 'Fundamentals',
    difficulty: 'Core',
    question: 'What is the forbidden energy gap (Eg) of a semiconductor?',
    answer:
      'It is the energy interval between the top of the valence band (Ev) and the bottom of the conduction band (Ec) in which no allowed electron energy states exist. An electron must gain at least Eg to break free and conduct electricity.',
  },
  {
    id: 'eg-v2',
    concept: 'Bands',
    difficulty: 'Core',
    question: 'Distinguish between valence band and conduction band.',
    answer:
      'The valence band holds outermost bound electrons involved in covalent bonding. The conduction band lies above the forbidden gap and holds free electrons that move easily under an electric field to produce current.',
  },
  {
    id: 'eg-v3',
    concept: 'Intrinsic',
    difficulty: 'Core',
    question: 'What is an intrinsic semiconductor?',
    answer:
      'A pure, undoped semiconductor (such as pure Ge or Si) where the number of free electrons equals the number of holes (n = p = nᵢ), and all charge carriers arise solely from thermal excitation across Eg.',
  },
  {
    id: 'eg-v4',
    concept: 'Temperature Effect',
    difficulty: 'Core',
    question: 'Why does the resistance of an intrinsic semiconductor decrease as temperature increases?',
    answer:
      'As temperature rises, thermal energy breaks more covalent bonds, creating exponentially more electron–hole pairs (nᵢ ∝ exp[−Eg/(2kBT)]). This huge increase in carrier concentration outweighs the drop in mobility, sharply lowering resistance.',
  },
  {
    id: 'eg-v5',
    concept: 'Formula',
    difficulty: 'Intermediate',
    question: 'Why is there a factor of 2 in Eg = 2 kB × slope?',
    answer:
      'In an intrinsic semiconductor, thermal excitation creates electrons and holes in pairs (n · p = nᵢ² ∝ exp[−Eg/(kBT)]), so the single-carrier concentration scales as nᵢ ∝ exp[−Eg/(2kBT)]. Hence the slope of ln(R) vs 1/T equals Eg / (2 kB), giving Eg = 2 kB × slope.',
  },
  {
    id: 'eg-v6',
    concept: 'Logarithm Units',
    difficulty: 'Intermediate',
    question: 'What changes if you plot log₁₀(R) instead of natural log ln(R) against 1/T?',
    answer:
      'Since ln(R) = 2.303 × log₁₀(R), the formula becomes Eg = 2.303 × 2 kB × slope₁₀ = 4.606 kB × slope₁₀. Mixing ln and log₁₀ causes an error by a factor of 2.303!',
  },
  {
    id: 'eg-v7',
    concept: 'Comparison',
    difficulty: 'Intermediate',
    question: 'Why are typical room-temperature values Eg(Ge) ≈ 0.67 eV and Eg(Si) ≈ 1.12 eV different?',
    answer:
      'Silicon atoms are smaller with stronger covalent bonds than Germanium, so more energy is required to liberate an electron from a Si–Si bond than from a Ge–Ge bond. Therefore Si has a larger band gap and steeper ln(R) vs 1/T slope.',
  },
  {
    id: 'eg-v8',
    concept: 'Apparatus',
    difficulty: 'Intermediate',
    question: 'Why is a silicone-oil bath preferred over water for heating up to 120 °C?',
    answer:
      'Water boils at 100 °C and conducts electricity slightly (risking leakage across terminals). Silicone oil has a high boiling point, is electrically insulating, and transfers heat uniformly to the sample.',
  },
  {
    id: 'eg-v9',
    concept: 'Units',
    difficulty: 'Core',
    question: 'Why must temperature be expressed in Kelvin rather than Celsius in R(T) = R₀ exp[Eg/(2kBT)]?',
    answer:
      'Because thermal energy kBT depends on absolute thermodynamic temperature measured from absolute zero (0 K). Using °C in 1/T gives a completely wrong slope and can even divide by zero at 0 °C.',
  },
  {
    id: 'eg-v10',
    concept: 'Sources of Error',
    difficulty: 'Conceptual',
    question: 'Name two limitations of the simple formula R(T) = R₀ exp[Eg/(2kBT)] in real experiments.',
    answer:
      'First, it ignores the weak temperature dependence of carrier mobility (μ ∝ T⁻³⁄²) and effective density of states (Nc, Nv ∝ T³⁄²). Second, real samples contain trace impurities that cause extrinsic conduction at lower temperatures.',
  },
]
