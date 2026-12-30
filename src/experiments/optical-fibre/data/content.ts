import type { GuidedStep, ModelAssumption, VivaQuestion } from '../../../core/types/experiment'

export const FIBRE_GUIDED_STEPS: GuidedStep[] = [
  {
    id: 'select-pmma',
    title: 'Select Fibre & Laser Source',
    instruction:
      'Keep the PMMA polymer multimode fibre selected (n₁ = 1.492, n₂ = 1.402) with the 650 nm red diode laser.',
    hint: 'For a step-index fibre in air, theoretical NA = √(1.492² − 1.402²) ≈ 0.510 and θₐ ≈ 30.7°.',
    recommendedAction: 'Set PMMA + 650 nm',
  },
  {
    id: 'test-tir',
    title: 'Explore Guided vs Leaky Rays',
    instruction:
      'Slowly sweep the Laser Launch Angle (θ_in) past θₐ ≈ 30.7° (try 36°) to watch the ray leak into the cladding, then return inside the acceptance cone.',
    hint: 'Total Internal Reflection only occurs when boundary incidence ϕ = 90° − θ_r exceeds the critical angle θ_c.',
    recommendedAction: 'Test Leaky Ray (36°)',
  },
  {
    id: 'record-distance',
    title: 'Measure Output Spot Diameter',
    instruction:
      'Set screen distance L (for example 25 mm) and click Record Simulated Reading to log the quantized (L, D) pair.',
    hint: 'Both L and D are rounded to ±0.5 mm to match a steel metric ruler and concentric screen circles.',
    recommendedAction: 'Record at L = 25 mm',
  },
  {
    id: 'sweep-distances',
    title: 'Collect Multiple Screen Distances',
    instruction:
      'Record at least 4 distinct distances L (or click Run Simulated Sweep for L = 15..50 mm) so you can fit a straight line D vs L.',
    hint: 'You can also switch to Observation Table and click Add User Measurement to enter real lab readings separately.',
    recommendedAction: 'Run Sweep (15..50 mm)',
  },
  {
    id: 'verify-na',
    title: 'Compare NA = sin θₐ with √(n₁² − n₂²)',
    instruction:
      'Open Graph & Analysis to compare the experimental OLS slope NA against √(n₁² − n₂²) and review the NA vs n₂ curve.',
    hint: 'Switch to Free Mode to tune n₁ and n₂ independently and test narrow-cone glass fibres.',
    recommendedAction: 'Open Graph & Analysis',
  },
]

export const FIBRE_MODEL_ASSUMPTIONS: ModelAssumption[] = [
  {
    id: 'step-index-air',
    title: 'Step-Index Fibre in Air (n₀ = 1.000)',
    statement:
      'Assumes uniform core refractive index n₁ and uniform cladding index n₂ (n₁ > n₂) with air (n₀ = 1.000) at both the input and output end faces.',
    impact: 'Directly yields NA = sin θₐ = √(n₁² − n₂²).',
  },
  {
    id: 'ray-optics-regime',
    title: 'Geometric Ray Optics (Multimode Limit)',
    statement:
      'Uses Snell’s law and total internal reflection for meridional rays, appropriate when core diameter is much larger than wavelength λ (e.g., PMMA 980 µm fibre).',
    impact: 'Wave-optics diffraction divergence and skew rays are excluded from the screen spot formula.',
  },
  {
    id: 'point-exit-aperture',
    title: 'Negligible Finite Core Exit Aperture',
    statement:
      'Spot diameter on the screen is calculated as D = 2 L tan θₐ assuming the fibre tip acts like a point vertex at L ≫ core diameter.',
    impact: 'At very short distances (L < 10 mm), finite core width adds a small positive diameter offset.',
  },
  {
    id: 'no-dispersion-bending',
    title: 'Dispersion-Free & Straight Fibre',
    statement:
      'Core and cladding indices n₁, n₂ are treated as wavelength-independent constants, and macro-bending / micro-bending attenuation losses are neglected.',
    impact: 'Changing laser colour updates the beam visualization cleanly while keeping textbook comparison exact.',
  },
  {
    id: 'ruler-resolution',
    title: 'Deterministic Ruler Least Count (±0.5 mm)',
    statement:
      'Simulated distance L and spot diameter D readings are quantized deterministically to 0.5 mm (no synthetic random noise). Partial-derivative propagation computes ±δNA.',
    impact: 'Small residual % error against √(n₁² − n₂²) comes honestly from 0.5 mm rule rounding.',
  },
  {
    id: 'source-separation',
    title: 'Simulated vs User-Entered Provenance',
    statement:
      'Every observation row stores whether it originated from the physics solver (Simulated) or was typed/edited by the student (User Entered).',
    impact: 'Allows transparent mixing, filtering, plotting, and CSV export of theoretical and real lab readings.',
  },
]

export const FIBRE_VIVA_QUESTIONS: VivaQuestion[] = [
  {
    id: 'of-1',
    concept: 'Definition',
    difficulty: 'Core',
    question: 'What is Numerical Aperture (NA) of an optical fibre and what does it signify physically?',
    answer:
      'Numerical Aperture is the sine of the maximum acceptance half-angle in air (NA = sin θₐ). It measures the light-gathering capability of an optical fibre: a larger NA accepts light over a wider cone of angles.',
  },
  {
    id: 'of-2',
    concept: 'TIR Condition',
    difficulty: 'Core',
    question: 'What are the two essential conditions for Total Internal Reflection (TIR) inside an optical fibre?',
    answer:
      'First, light must travel from an optically denser medium (core, n₁) toward a rarer medium (cladding, n₂), so n₁ > n₂. Second, the angle of incidence at the core–cladding boundary must exceed the critical angle θ_c = arcsin(n₂ / n₁).',
  },
  {
    id: 'of-3',
    concept: 'Formula Relation',
    difficulty: 'Core',
    question: 'How does NA = sin θₐ relate to the core and cladding refractive indices?',
    answer:
      'By applying Snell’s law at the air–core entrance face and setting the internal boundary angle equal to the critical angle θ_c, we obtain NA = n₀ sin θₐ = √(n₁² − n₂²). In air (n₀ = 1), NA = sin θₐ = √(n₁² − n₂²).',
  },
  {
    id: 'of-4',
    concept: 'Screen Measurement',
    difficulty: 'Core',
    question: 'Derive the screen formula NA = D / √(D² + 4L²) from acceptance angle θₐ.',
    answer:
      'On a circular spot of diameter D at distance L from the fibre end, tan θₐ = (D/2) / L = D / (2L). From the right triangle with opposite side D and adjacent side 2L, the hypotenuse is √(D² + 4L²), giving sin θₐ = D / √(D² + 4L²).',
  },
  {
    id: 'of-5',
    concept: 'Role of Cladding',
    difficulty: 'Intermediate',
    question: 'Why does an optical fibre require cladding instead of leaving the bare glass core in air?',
    answer:
      'Without cladding, dust, moisture, oil, or touching supports at the bare surface alter the boundary index and scatter light out, while air’s low index produces an overly large NA and high modal dispersion. Cladding protects the core, keeps TIR predictable, and reduces crosstalk.',
  },
  {
    id: 'of-6',
    concept: 'Leaky Rays',
    difficulty: 'Core',
    question: 'What happens if a laser beam enters the fibre at an angle greater than θₐ?',
    answer:
      'The refracted ray strikes the core–cladding interface at an angle ϕ smaller than the critical angle θ_c. Instead of undergoing total internal reflection, most energy refracts into the cladding and is rapidly attenuated (leaky ray).',
  },
  {
    id: 'of-7',
    concept: 'Polymer vs Glass',
    difficulty: 'Intermediate',
    question: 'Why do PMMA polymer lab fibres have much higher NA (~0.5) than silica telecom fibres (~0.14–0.22)?',
    answer:
      'PMMA kits use a larger refractive index contrast between acrylic core (n₁ ≈ 1.492) and fluorinated cladding (n₂ ≈ 1.402), yielding a wide cone that is easy to couple and measure visually. Telecom fibres keep Δ small to minimize modal dispersion and maximize bandwidth.',
  },
  {
    id: 'of-8',
    concept: 'Fractional Index',
    difficulty: 'Intermediate',
    question: 'What is the fractional refractive index difference Δ, and how does it relate to NA?',
    answer:
      'Δ = (n₁² − n₂²) / (2n₁²) ≈ (n₁ − n₂) / n₁ when n₁ ≈ n₂. Therefore NA = n₁ √(2Δ). Typical glass fibres keep Δ around 0.5% to 2%.',
  },
  {
    id: 'of-9',
    concept: 'Experimental Errors',
    difficulty: 'Conceptual',
    question: 'Name two practical sources of error when measuring spot diameter D on the target screen.',
    answer:
      'First, the outer edge of the output laser spot diffuses softly (and shows speckle), making exact visual edge judgment uncertain. Second, if the fibre end face is not perpendicular to the screen axis, the spot becomes slightly elliptical.',
  },
  {
    id: 'of-10',
    concept: 'OLS Slope Method',
    difficulty: 'Conceptual',
    question: 'Why is plotting D versus L better than computing NA from a single (L, D) measurement?',
    answer:
      'Because D = (2 tan θₐ) L is linear, a least-squares fit across several distances averages out ±0.5 mm ruler rounding errors, reveals any non-zero offset from finite core diameter or zero-scale error, and provides a statistical uncertainty.',
  },
]
