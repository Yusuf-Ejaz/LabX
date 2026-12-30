import type { GuidedStep, ModelAssumption, VivaQuestion } from '../../../core/types/experiment'

export const THERMISTOR_GUIDED_STEPS: GuidedStep[] = [
  {
    id: 'baseline-25',
    title: 'Measure Room-Temperature Baseline (25 °C)',
    instruction:
      'Verify the 10 kΩ NTC thermistor (β = 3950 K) sits immersed in the 25.0 °C water bath and record your first Heating reading.',
    hint: 'At T₀ = 25.0 °C (298.15 K), the ohmmeter reads exactly R₀ = 10,000 Ω.',
    recommendedAction: 'Record at 25 °C',
  },
  {
    id: 'heat-bath',
    title: 'Heat Water Bath Gradually',
    instruction:
      'Click Heat (or drag the temperature slider to ~55–85 °C) and observe how the ohmmeter resistance drops sharply and nonlinearly as temperature rises.',
    hint: 'The electric heater automatically stops safely at 85.0 °C (below water boiling point).',
    recommendedAction: 'Run Heat Sweep 25→85°C',
  },
  {
    id: 'cool-bath',
    title: 'Cool Bath & Compare Reverse Cycle',
    instruction:
      'Switch the phase tag to Cooling and record readings while cooling back down from 85 °C toward 25 °C (or click Cool 85→25°C).',
    hint: 'In an ideal equilibrium bath with no thermal lag, cooling resistance retraces the heating curve identically.',
    recommendedAction: 'Run Cool Sweep 85→25°C',
  },
  {
    id: 'check-graphs',
    title: 'Inspect R vs T and ln(R) vs 1/T Graphs',
    instruction:
      'Open Graph & Analysis to contrast the nonlinear exponential curve R(T) with the straight line ln(R) vs 1/T whose slope directly equals β (K).',
    hint: 'Try Free Mode to adjust R₀ and β directly and observe how α = −β/T² changes.',
    recommendedAction: 'Open Graph & Analysis',
  },
]

export const THERMISTOR_MODEL_ASSUMPTIONS: ModelAssumption[] = [
  {
    id: 'steinhart-beta',
    title: 'Steinhart–Beta Equation (Kelvin Only)',
    statement:
      'Resistance follows R(T) = R₀ exp[β(1/T − 1/T₀)] with T and T₀ strictly in Kelvin (T > 0 K). Full 3-coefficient Steinhart–Hart corrections are omitted.',
    impact: 'Highly accurate (~±0.5 °C) across typical 25–85 °C undergraduate water-bath labs.',
  },
  {
    id: 'thermal-equilibrium',
    title: 'Thermal Equilibrium (No Lag Hysteresis)',
    statement:
      'Assumes the thermometer bulb and NTC thermistor bead share the exact same stirred water-bath temperature during both heating and cooling cycles.',
    impact: 'Real unstirred baths show slight loop hysteresis unless heated/cooled slowly.',
  },
  {
    id: 'no-self-heating',
    title: 'Negligible Joule Self-Heating',
    statement:
      'The digital ohmmeter uses a very small internal DC test current, so I²R self-heating inside the thermistor bead is neglected.',
    impact: 'Ensures measured resistance reflects only water-bath temperature.',
  },
  {
    id: 'safe-water-range',
    title: 'Safe Water-Bath Temperature Range',
    statement:
      'Temperatures are constrained to 25.0–85.0 °C so the simulated apparatus never depicts dangerous boiling or overheating conditions.',
    impact: 'Mirrors safe B.Tech physics lab operating guidelines.',
  },
  {
    id: 'meter-resolution',
    title: 'Deterministic Meter Resolution (Zero Noise)',
    statement:
      'Thermometer displays to ±0.1 °C and ohmmeter to ±1 Ω without artificial random noise. β is recovered via OLS regression of ln(R) against 1/T.',
    impact: 'Tiny residual difference from nominal β (~0.01–0.1%) arises honestly from 1 Ω quantization.',
  },
  {
    id: 'source-separation',
    title: 'Simulation Parameters vs Measured Data',
    statement:
      'Preset R₀ and β define the underlying NTC model, whereas experimental β and R₀ in Graph & Analysis are extracted solely from recorded table rows.',
    impact: 'Editing or adding User Entered observations immediately recalculates β, R₀, and α.',
  },
]

export const THERMISTOR_VIVA_QUESTIONS: VivaQuestion[] = [
  {
    id: 'th-1',
    concept: 'Definition',
    difficulty: 'Core',
    question: 'What is a thermistor?',
    answer:
      'A thermistor (thermal resistor) is a temperature-sensitive semiconductor resistor whose electrical resistance changes dramatically with a small change in temperature.',
  },
  {
    id: 'th-2',
    concept: 'NTC vs PTC',
    difficulty: 'Core',
    question: 'What is the difference between an NTC and a PTC thermistor?',
    answer:
      'In an NTC (Negative Temperature Coefficient) thermistor, resistance decreases exponentially as temperature increases. In a PTC (Positive Temperature Coefficient) thermistor, resistance increases with temperature (often sharply near a switching temperature).',
  },
  {
    id: 'th-3',
    concept: 'Conduction Physics',
    difficulty: 'Core',
    question: 'Why does the resistance of an NTC thermistor decrease as temperature increases?',
    answer:
      'Thermistors are made of semiconducting metal oxides. As temperature rises, thermal energy excites far more electrons and holes into the conduction band, dramatically increasing carrier density and lowering resistance.',
  },
  {
    id: 'th-4',
    concept: 'Absolute Temperature',
    difficulty: 'Core',
    question: 'Why must temperature T be converted to Kelvin before using R(T) = R₀ exp[β(1/T − 1/T₀)]?',
    answer:
      'Thermal excitation probabilities depend on k_B T where T is absolute thermodynamic temperature. Substituting Celsius causes a catastrophic mathematical error and even division by zero at 0 °C.',
  },
  {
    id: 'th-5',
    concept: 'Material Constant',
    difficulty: 'Core',
    question: 'What is the physical meaning and unit of the material constant β?',
    answer:
      'Beta (β, in Kelvin) characterizes the thermal sensitivity of the semiconductor oxide material. A larger β produces a steeper drop in resistance per degree rise and a steeper slope on the ln(R) vs 1/T plot.',
  },
  {
    id: 'th-6',
    concept: 'Temperature Coefficient',
    difficulty: 'Intermediate',
    question: 'Write the temperature coefficient formula α for an NTC thermistor and explain why it is negative.',
    answer:
      'α = (1/R)(dR/dT) = −β / T². Because dR/dT is negative (resistance falls as T rises), α is negative—typically around −3% to −5% per °C at room temperature, about 10× more sensitive than metals.',
  },
  {
    id: 'th-7',
    concept: 'Linear vs Nonlinear',
    difficulty: 'Intermediate',
    question: 'How does the thermistor R–T relationship differ from a linear metal like copper?',
    answer:
      'A metal follows an approximately linear rule R(T) ≈ R₀[1 + α(T − T₀)] with small positive α (~+0.39%/°C). An NTC thermistor follows a strongly nonlinear exponential law R₀ exp[β(1/T − 1/T₀)] with large negative temperature-dependent α.',
  },
  {
    id: 'th-8',
    concept: 'Linearization',
    difficulty: 'Core',
    question: 'How do you obtain a straight-line graph from thermistor data and find β?',
    answer:
      'Taking natural logarithms gives ln(R) = β(1/T) + [ln(R₀) − β/T₀]. Plotting ln(R) on the y-axis against 1/T (K⁻¹) on the x-axis produces a straight line whose slope directly equals β (in K).',
  },
  {
    id: 'th-9',
    concept: 'Heating vs Cooling',
    difficulty: 'Conceptual',
    question: 'Why might heating and cooling curves differ slightly in a real laboratory experiment?',
    answer:
      'If the water bath is heated or cooled too rapidly without continuous stirring, the thermometer and thermistor bead experience thermal lag and sit at slightly different instantaneous temperatures, producing apparent loop hysteresis.',
  },
  {
    id: 'th-10',
    concept: 'Self-Heating',
    difficulty: 'Conceptual',
    question: 'Why should only a very small measuring current be passed through a thermistor?',
    answer:
      'Excessive current causes Joule self-heating (P = I²R), raising the thermistor bead temperature above the surrounding water bath and producing erroneously low resistance readings.',
  },
]
