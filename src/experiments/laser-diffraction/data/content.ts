import type { GuidedStep, ModelAssumption, VivaQuestion } from '../../../core/types/experiment'

export const GRATING_GUIDED_STEPS: GuidedStep[] = [
  {
    id: 'laser-on',
    title: 'Switch Laser ON & Identify Central Maximum (n = 0)',
    instruction:
      'Ensure the He-Ne Red laser (632.8 nm) is powered ON with the 15,000 LPI grating at D = 50.0 cm. Locate the brightest central spot (n = 0) at x = 0.0 cm.',
    hint: 'At n = 0 the path difference is zero for every wavelength, so λ = g·sinθ/n is undefined at the center.',
    recommendedAction: 'Set He-Ne & n = 0',
  },
  {
    id: 'inspect-first-order',
    title: 'Select First-Order Maxima (n = ±1)',
    instruction:
      'Click order n = 1 (or click the +1 / −1 spot on the white screen) and observe the symmetric displacements xL and xR plus diffraction angle θ₁.',
    hint: 'Use the 2× or 4× zoom controls on the White Observation Screen to inspect spot positions clearly along the cm scale.',
    recommendedAction: 'Select Order n = 1',
  },
  {
    id: 'record-first-order',
    title: 'Record First-Order Measurement',
    instruction:
      'Click Record Order n=1 (Simulated) to save D, xL, xR, mean x, sinθ, and calculated wavelength λ into the editable Observation Table.',
    hint: 'Measuring both left and right maxima symmetrically cancels any tiny misalignment of the zero mark.',
    recommendedAction: 'Record Order n = 1',
  },
  {
    id: 'record-all',
    title: 'Record Higher-Order Maxima',
    instruction:
      'Record higher observable orders (such as n = 2) or click Record All Orders to compare wavelength estimates across multiple orders.',
    hint: 'Notice why higher orders spread farther apart: sinθ = n(λ/g) grows linearly with n, and orders with nλ ≥ g cannot exist.',
    recommendedAction: 'Record All Orders',
  },
  {
    id: 'analyze-graph',
    title: 'Verify sinθ vs n Graph & Practical Record',
    instruction:
      'Open Graph & Analysis to check the linear fit of sinθ against n, mean wavelength in cm, m, and nm, and review the 12-part Theory & Record tab.',
    hint: 'Try Free Mode to tune custom laser wavelengths (400–700 nm) or grating densities (2,500–25,000 LPI).',
    recommendedAction: 'Open Graph & Analysis',
  },
]

export const GRATING_MODEL_ASSUMPTIONS: ModelAssumption[] = [
  {
    id: 'normal-incidence',
    title: 'Normal Incidence & Coaxial Screen',
    statement:
      'The collimated laser beam strikes the vertical diffraction grating perpendicularly (θ_i = 0°), and the flat observation screen is parallel to the grating plane.',
    impact: 'Guarantees symmetrical left/right maxima (±x) and exact formula sinθ = x / √(x² + D²).',
  },
  {
    id: 'grating-element',
    title: 'Uniform Grating Element (g = 2.54 / N cm)',
    statement:
      'Line density N is specified in lines per inch (LPI). Using 1 inch = 2.54 cm exactly yields g = 2.54 / N cm, kept in consistent cm units throughout.',
    impact: 'Avoids mixing inch, millimetre, cm, and metre units during λ = (2.54 × sinθ)/(nN) calculations.',
  },
  {
    id: 'zero-order-guard',
    title: 'Zero-Order & Impossible-Order Validation',
    statement:
      'The central maximum (n = 0) gives sinθ = 0 so λ is mathematically undefined (0/0) and excluded from mean λ. Orders with nλ ≥ g (sinθ ≥ 1) are flagged physically impossible.',
    impact: 'Prevents division-by-zero errors and teaches physical propagation limits.',
  },
  {
    id: 'far-field-plane',
    title: 'Far-Field Fraunhofer Diffraction',
    statement:
      'Assumes screen distance D is much larger than grating aperture illuminated by the laser beam, producing sharp point-like principal maxima on the screen.',
    impact: 'Spot centers match exact grating equation angles without near-field Fresnel distortion.',
  },
  {
    id: 'scale-resolution',
    title: 'Deterministic Metre-Scale Resolution (±0.1 cm)',
    statement:
      'Simulated xL, xR, and D readings are quantized deterministically to 0.1 cm (1 mm steel rule, zero random noise) with partial-derivative propagation into ±δλ.',
    impact: 'Produces realistic small % errors (~0.1–0.6%) matching careful undergraduate lab measurements.',
  },
  {
    id: 'source-provenance',
    title: 'Simulated vs User-Entered Provenance',
    statement:
      'Rows from the simulator carry a Simulated badge while manually added or inline-edited rows carry a User Entered badge in the table, graph, and CSV export.',
    impact: 'Makes it transparent which data came from the physics model vs student observations.',
  },
]

export const GRATING_VIVA_QUESTIONS: VivaQuestion[] = [
  {
    id: 'ld-1',
    concept: 'Diffraction Grating',
    difficulty: 'Core',
    question: 'What is a plane transmission diffraction grating?',
    answer:
      'It is an optically flat glass plate or replica film ruled with a very large number of equidistant, parallel opaque lines separated by narrow transparent slits. It splits a light beam into sharp constructive interference maxima at discrete angles.',
  },
  {
    id: 'ld-2',
    concept: 'Grating Element',
    difficulty: 'Core',
    question: 'Define grating element (g) and write its formula for N lines per inch.',
    answer:
      'The grating element g (also written d or a+b) is the center-to-center distance between two adjacent transparent slits. Since 1 inch = 2.54 cm, for a grating with N lines per inch, g = 2.54 / N cm.',
  },
  {
    id: 'ld-3',
    concept: 'Central Maximum',
    difficulty: 'Core',
    question: 'What is the zero-order (central) maximum and why cannot it be used to calculate wavelength λ?',
    answer:
      'The central maximum (n = 0) is the bright undiffracted spot straight ahead of the laser (θ = 0°). Path difference is zero for every wavelength, so sinθ = 0 and λ = (g sinθ)/n becomes 0/0 (undefined).',
  },
  {
    id: 'ld-4',
    concept: 'Higher Orders',
    difficulty: 'Core',
    question: 'Why do higher diffraction orders appear farther away from the central maximum?',
    answer:
      'From the grating equation sinθ = nλ/g, increasing the diffraction order n increases sinθ proportionally. Because x = D tanθ increases even faster with θ, higher orders fan out farther from the center.',
  },
  {
    id: 'ld-5',
    concept: 'Maximum Order',
    difficulty: 'Intermediate',
    question: 'Why are only a finite number of diffraction orders visible on the screen?',
    answer:
      'Since |sinθ| cannot exceed 1 (light cannot diffract beyond 90° from the normal), the maximum possible order is limited to the largest integer strictly less than g/λ (i.e., n_max = ⌊g/λ⌋).',
  },
  {
    id: 'ld-6',
    concept: 'Screen Formula',
    difficulty: 'Core',
    question: 'Why do we use sinθ = x / √(x² + D²) instead of tanθ ≈ sinθ here?',
    answer:
      'With dense gratings (e.g., 15,000 LPI), diffraction angles reach 20°–50°, where the small-angle approximation (sinθ ≈ tanθ) fails badly. Using sinθ = x / √(x² + D²) from the exact right triangle avoids large systematic error.',
  },
  {
    id: 'ld-7',
    concept: 'Symmetry',
    difficulty: 'Core',
    question: 'Why do we measure both left (xL) and right (xR) displacements and take their mean?',
    answer:
      'Averaging |xL| and |xR| cancels small zero-mark alignment errors of the central maximum and reduces slight tilt errors if the grating or screen is not perfectly perpendicular.',
  },
  {
    id: 'ld-8',
    concept: 'Laser Suitability',
    difficulty: 'Intermediate',
    question: 'Why is a laser ideal for this diffraction experiment compared to an ordinary torch bulb?',
    answer:
      'A laser is intensely bright, highly monochromatic (single wavelength), collimated, and spatially coherent, producing sharp bright circular spots on a screen even in normal room lighting without needing slits or a telescope.',
  },
  {
    id: 'ld-9',
    concept: 'Grating Density',
    difficulty: 'Intermediate',
    question: 'What happens to the diffraction pattern if you replace a 5,000 LPI grating with a 15,000 LPI grating?',
    answer:
      'Increasing N shrinks the grating element g = 2.54/N to one-third. Since sinθ = nλ/g, the diffraction angles and spot separations increase sharply, while the total number of observable orders decreases.',
  },
  {
    id: 'ld-10',
    concept: 'Unit Conversion',
    difficulty: 'Core',
    question: 'Convert a calculated wavelength of 6.328 × 10⁻⁵ cm into metres and nanometres.',
    answer:
      '1 cm = 10⁻² m, so λ = 6.328 × 10⁻⁷ m. Since 1 m = 10⁹ nm (or 1 cm = 10⁷ nm), λ = 6.328 × 10⁻⁵ × 10⁷ = 632.8 nm.',
  },
]
