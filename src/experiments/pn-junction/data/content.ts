import type { GuidedStep, ModelAssumption, VivaQuestion } from '../../../core/types/experiment'

export const PN_GUIDED_STEPS: GuidedStep[] = [
  {
    id: 'select-forward',
    title: 'Configure Forward Bias Circuit',
    instruction:
      'Keep the circuit in Forward Bias mode with the Silicon (Si) diode selected and the 330 Ω series resistor in place.',
    hint: 'In forward bias, the positive terminal of the DC supply connects to the P-type anode through the limiting resistor and milliammeter.',
    recommendedAction: 'Set Si Forward',
  },
  {
    id: 'record-subknee',
    title: 'Measure Below Knee Voltage',
    instruction:
      'Slowly raise the DC supply to ~0.40 V and record a reading. Notice that current remains nearly zero because the depletion barrier still opposes majority carriers.',
    hint: 'Adjust the slider or use the + fine-step button, then click Record Reading to Table.',
    recommendedAction: 'Jump to 0.40 V',
  },
  {
    id: 'sweep-forward',
    title: 'Collect Forward Conduction Readings',
    instruction:
      'Record at least 6 forward bias points spanning 0.5 V up to 4.5 V (or use Run Deterministic Forward Sweep) to capture the sharp exponential knee.',
    hint: 'Observe how Vd changes very little (~0.62–0.71 V) even as current rises from 1 mA to over 11 mA.',
    recommendedAction: 'Run Forward Sweep',
  },
  {
    id: 'reverse-bias',
    title: 'Switch to Reverse Bias & Microammeter',
    instruction:
      'Flip the polarity to Reverse Bias, raise |Vs| to 10–25 V, and record at least 3 readings in µA.',
    hint: 'Notice how the ammeter switches to microamperes (µA) because only minority carrier saturation and package surface leakage flow.',
    recommendedAction: 'Flip to Reverse',
  },
  {
    id: 'analyze-graph',
    title: 'Inspect V-I Plot & Extract Parameters',
    instruction:
      'Open the Graph & Analysis tab to verify the knee voltage (Vk), dynamic resistance (rd), and ideality factor (η) from your semi-log ln(I) vs Vj fit.',
    hint: 'Try switching to Germanium (Ge) later in Free Mode to compare Vk ≈ 0.25 V against Silicon Vk ≈ 0.65 V.',
    recommendedAction: 'Open Graph & Analysis',
  },
]

export const PN_MODEL_ASSUMPTIONS: ModelAssumption[] = [
  {
    id: 'shockley-plus-bulk',
    title: 'Shockley Diode + Ohmic Bulk Resistance',
    statement:
      'Current follows I = Iₛ(T)[exp(Vⱼ / ηVₜ) − 1] + Vⱼ / Rₗₑₐₖ with physical terminal voltage Vᵈ = Vⱼ + I·r_b. Solved deterministically with safeguarded Newton-Raphson.',
    impact: 'Accurately captures sub-knee, exponential knee, high-current series droop, and reverse leakage.',
  },
  {
    id: 'temp-scaling',
    title: 'Temperature Dependence of Iₛ(T)',
    statement:
      'Reverse saturation current scales as Iₛ(T) = Iₛ₀(T/T₀)^(3/η) exp[−(E₉ / ηk₈)(1/T − 1/T₀)] with T₀ = 298.15 K (25 °C). Self-heating inside the diode junction is neglected.',
    impact: 'Higher temperatures visibly increase reverse leakage and slightly shift the forward knee lower (~2 mV/°C).',
  },
  {
    id: 'ideal-meters',
    title: 'Ideal Benchtop Meters (No Loading)',
    statement:
      'The digital voltmeter is modeled with infinite input impedance (Rᵥ → ∞) and the milliammeter/microammeter with zero shunt burden resistance (Rₐ → 0 Ω).',
    impact: 'Real laboratory meters introduce tiny loading errors in very high-resistance reverse bias circuits.',
  },
  {
    id: 'deterministic-resolution',
    title: 'Deterministic Quantization (Zero Noise)',
    statement:
      'Displayed readings are quantized strictly to each instrument’s least count: 0.01 V / 0.01 mA (forward) and 0.1 V / 0.1 µA (reverse). Zero random jitter is injected.',
    impact: 'Guarantees reproducible readings identical to the underlying physical equations.',
  },
  {
    id: 'no-fake-breakdown',
    title: 'No Artificial Reverse Breakdown',
    statement:
      'Because a 1N4007 Si rectifier has V_RRM = 1000 V and OA79 Ge exceeds the 0–25 V teaching supply, reverse breakdown is intentionally not fabricated inside the 0–25 V range.',
    impact: 'Students observe authentic reverse saturation and surface leakage behavior rather than an unphysical knee.',
  },
  {
    id: 'kvl-exact',
    title: 'Kirchhoff’s Voltage Law (Exact)',
    statement:
      'At every operating point, Vᵈ + Iᵈ·Rₛ equals the applied DC power supply voltage Vₛ to better than 10⁻¹² V before meter rounding.',
    impact: 'You can verify Vᵈ + Vᵣ = Vₛ live under the Graph & Analysis tab.',
  },
]

export const PN_VIVA_QUESTIONS: VivaQuestion[] = [
  {
    id: 'v1',
    concept: 'Knee Voltage',
    difficulty: 'Core',
    question: 'What is the knee (cut-in) voltage of a PN junction diode, and what are its typical values for Si and Ge?',
    answer:
      'The knee voltage is the forward voltage at which the diode current begins to rise rapidly because the applied bias overcomes the built-in potential barrier. Typical room-temperature values are approximately 0.6–0.7 V for Silicon and 0.2–0.3 V for Germanium.',
  },
  {
    id: 'v2',
    concept: 'Current-Limiting Resistor',
    difficulty: 'Core',
    question: 'Why is a series resistor always connected with the diode during forward-bias testing?',
    answer:
      'Once forward voltage crosses the knee voltage, diode dynamic resistance drops sharply and current rises exponentially. The series resistor limits current to a safe value so the diode does not overheat and burn out.',
  },
  {
    id: 'v3',
    concept: 'Depletion Region',
    difficulty: 'Core',
    question: 'What happens to the depletion region width under forward bias and reverse bias?',
    answer:
      'In forward bias, the applied electric field opposes the built-in barrier field, narrowing the depletion region and allowing majority carriers to cross. In reverse bias, the applied field reinforces the built-in field, widening the depletion region and blocking majority carriers.',
  },
  {
    id: 'v4',
    concept: 'Instrumentation',
    difficulty: 'Core',
    question: 'Why do we use a milliammeter (mA) in forward bias and a microammeter (µA) in reverse bias?',
    answer:
      'Forward current is carried by majority carriers and reaches several milliamperes (mA). Reverse current consists only of thermally generated minority carriers and tiny package surface leakage, which is in the microampere (µA) or nanoampere (nA) range.',
  },
  {
    id: 'v5',
    concept: 'Resistance Definitions',
    difficulty: 'Intermediate',
    question: 'Differentiate between static (DC) resistance and dynamic (AC) resistance of a diode.',
    answer:
      'Static resistance Rf = Vd / Id is the ratio of voltage to current at a single DC operating point. Dynamic resistance rd = dVd / dId (or ΔVd / ΔId) is the reciprocal slope of the V-I curve around that operating point and is typically much smaller than Rf in forward conduction.',
  },
  {
    id: 'v6',
    concept: 'Ideality Factor',
    difficulty: 'Intermediate',
    question: 'What is the ideality factor (η) in the Shockley equation, and why is it between 1 and 2 for Silicon?',
    answer:
      'The ideality factor η measures how closely the diode follows pure diffusion theory (η = 1). When carrier recombination inside the depletion region is significant—common in real Silicon diodes—η increases toward 2 (here modeled as 1.75 for the Si rectifier preset).',
  },
  {
    id: 'v7',
    concept: 'Bandgap & Material',
    difficulty: 'Conceptual',
    question: 'Why does Germanium have a lower knee voltage and much higher reverse leakage current than Silicon?',
    answer:
      'Germanium has a smaller forbidden energy gap (Eg ≈ 0.67 eV vs 1.12 eV for Si). Fewer electron-volts are needed to thermally excite electron-hole pairs, producing a larger intrinsic carrier concentration, much larger reverse saturation current Iₛ, and a lower built-in barrier potential.',
  },
  {
    id: 'v8',
    concept: 'Temperature Effect',
    difficulty: 'Intermediate',
    question: 'How does increasing temperature affect the V-I characteristics of a PN junction diode?',
    answer:
      'Increasing temperature exponentially raises the reverse saturation current Iₛ(T) (roughly doubling every ~10 °C for Si). In forward bias, the knee voltage shifts leftward (decreases by approximately 2 mV per °C) for the same current.',
  },
  {
    id: 'v9',
    concept: 'Circuit Connections',
    difficulty: 'Core',
    question: 'Why is the voltmeter connected in parallel across the diode while the ammeter is in series?',
    answer:
      'A voltmeter measures potential difference between two terminals and must be placed across the diode so it does not include the resistor drop. An ammeter measures charge flow rate through a branch and must be placed in series so the same current passes through it.',
  },
  {
    id: 'v10',
    concept: 'Real vs Ideal',
    difficulty: 'Conceptual',
    question: 'In reverse bias (0–25 V), why does the microammeter reading grow slightly with voltage instead of staying strictly constant at Iₛ?',
    answer:
      'An ideal Shockley diode saturates flat at −Iₛ. Real packaged diodes also exhibit finite parallel surface leakage resistance (Rₗₑₐₖ) and junction generation current, causing a small linear rise in leakage current magnitude as reverse voltage increases.',
  },
]
