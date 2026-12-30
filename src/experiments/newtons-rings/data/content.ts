import type { GuidedStep, ModelAssumption, VivaQuestion } from '../../../core/types/experiment'

export const RINGS_GUIDED_STEPS: GuidedStep[] = [
  {
    id: 'select-source',
    title: 'Select Monochromatic Source',
    instruction:
      'Keep the Sodium D-line lamp selected (λ = 589.3 nm) with the default plano-convex lens (R = 100 cm). Observe the concentric dark center spot.',
    hint: 'A central dark spot confirms the π phase reversal occurring on reflection at the optically denser lower glass plate.',
    recommendedAction: 'Set Sodium (589.3 nm)',
  },
  {
    id: 'align-left-right',
    title: 'Align Left & Right Edges of a Dark Ring',
    instruction:
      'Select dark ring n = 6, align the vertical crosswire to its left edge and click Capture Left (xL), then align to its right edge and click Capture Right (xR).',
    hint: 'You can drag directly on the microscope eyepiece or use Align Left / Align Right + fine 0.01 mm step buttons.',
    recommendedAction: 'Select Ring n=6',
  },
  {
    id: 'record-first-ring',
    title: 'Record Your First Ring Diameter',
    instruction:
      'Once both xL and xR are captured, click Record Ring n=6 to compute D₆ = |xR − xL| and add it to the editable observation table.',
    hint: 'Measuring both edges cancels any arbitrary zero-scale offset x₀ on the travelling microscope.',
    recommendedAction: 'Capture & Record n=6',
  },
  {
    id: 'measure-multiple',
    title: 'Collect Multiple Dark Rings',
    instruction:
      'Measure at least 5 distinct dark rings (for example n = 2, 4, 6, 8, 10, 12, 14, 16) to support an accurate least-squares slope calculation.',
    hint: 'Use Measure Standard Rings (n = 2..16) to step through the exact deterministic physics model automatically.',
    recommendedAction: 'Measure n = 2..16',
  },
  {
    id: 'analyze-result',
    title: 'Verify Dₙ² vs n Slope & Lens R',
    instruction:
      'Open the Graph & Analysis tab to inspect the linear plot of Dₙ² against n, check R², compare the OLS and difference-pair estimates, and read the final result.',
    hint: 'In Free Mode you can also change the lens radius R, wavelength λ, or edit table rows inline.',
    recommendedAction: 'Open Graph & Analysis',
  },
]

export const RINGS_MODEL_ASSUMPTIONS: ModelAssumption[] = [
  {
    id: 'paraxial-thin-film',
    title: 'Paraxial Thin-Film Geometry (r ≪ R)',
    statement:
      'Air-film thickness follows t(r) = r² / (2R), which agrees with the exact sphere sagitta R − √(R² − r²) to better than 0.01% across the visible ±7.5 mm field for R ≥ 40 cm.',
    impact: 'Directly yields the linear textbook relation Dₙ² = 4 n λ R.',
  },
  {
    id: 'air-medium',
    title: 'Air Film Refractive Index (µ = 1.000)',
    statement:
      'The wedge between the plano-convex lens and optically flat glass plate is filled with air at atmospheric conditions, modeled with µ = 1.000.',
    impact: 'Introducing a liquid (µ > 1) would shrink ring diameters by 1/√µ.',
  },
  {
    id: 'normal-incidence',
    title: 'Normal Incidence & Two-Beam Interference',
    statement:
      'Light strikes the film at normal incidence (cos θ = 1). Reflected intensity uses two-beam interference I(r) = I₀ sin²(πr² / λR) including the π phase shift at the air-to-glass lower boundary.',
    impact: 'Produces exact zero intensity at r = 0 (central dark spot) and at every dark ring n = 1, 2, 3…',
  },
  {
    id: 'ideal-point-contact',
    title: 'Ideal Point Contact (Zero Dust / Flattening)',
    statement:
      'No dust particle, trapped film thickness offset, or elastic lens flattening is added, so the ideal theoretical Dₙ² vs n line passes through (0, 0).',
    impact: 'Real laboratory setups use the difference method (Dₙ₊ₚ² − Dₙ²) to cancel nonzero contact thickness.',
  },
  {
    id: 'monochromatic-source',
    title: 'Coherent Monochromatic Illumination',
    statement:
      'Source wavelength λ is treated as strictly single-valued (for sodium, the mean D-line 589.3 nm). Doublet beating between D₁ (589.6 nm) and D₂ (589.0 nm) is omitted.',
    impact: 'Fringe visibility stays near 100% across all displayed rings.',
  },
  {
    id: 'vernier-resolution',
    title: 'Deterministic Vernier Least Count (Zero Noise)',
    statement:
      'Travelling microscope scale readings are quantized to LC = 0.01 mm (0.5 mm main scale, 50 vernier divisions) with zero random jitter. Uncertainty propagates δD = √2 · LC ≈ 0.014 mm.',
    impact: 'Small residual percentage error (~0.1–0.5%) arises honestly from discrete vernier rounding, not fake noise.',
  },
]

export const RINGS_VIVA_QUESTIONS: VivaQuestion[] = [
  {
    id: 'nr-1',
    concept: 'Central Dark Spot',
    difficulty: 'Core',
    question: "Why is the central spot dark in reflected-light Newton's rings?",
    answer:
      'At the point of contact, the air film thickness t = 0, so the geometric path difference is zero. However, the ray reflected from the optically denser lower glass plate undergoes a π phase change (equivalent to λ/2 path difference), causing destructive interference at the center.',
  },
  {
    id: 'nr-2',
    concept: 'Circular Fringes',
    difficulty: 'Core',
    question: "Why are Newton's rings concentric circles centered at the point of contact?",
    answer:
      'Each interference fringe is a locus of constant air-film thickness (fringe of equal thickness). Because the lower surface of the plano-convex lens is spherical, points of equal film thickness lie on concentric circles centered at the point of contact.',
  },
  {
    id: 'nr-3',
    concept: 'Fringe Spacing',
    difficulty: 'Core',
    question: 'Why do the rings get progressively closer together as the ring order n increases?',
    answer:
      'Because ring radius varies as rₙ ∝ √n. The difference √(n+1) − √n decreases rapidly with increasing n, meaning consecutive rings crowd closer together toward the outer edge.',
  },
  {
    id: 'nr-4',
    concept: 'Optical Geometry',
    difficulty: 'Core',
    question: 'Why is a plano-convex lens of large radius of curvature (e.g., 100 cm) preferred?',
    answer:
      'Ring diameter satisfies Dₙ ∝ √R. A large radius of curvature keeps the air-film wedge angle very small, making the rings wider, clearer, and far easier to resolve accurately with a travelling microscope.',
  },
  {
    id: 'nr-5',
    concept: 'Beam Splitter',
    difficulty: 'Core',
    question: 'Why is the semi-silvered glass plate inclined at 45° to the horizontal?',
    answer:
      'A 45° glass plate reflects the horizontal collimated beam vertically downward onto the lens-plate assembly at normal incidence, while allowing the upward reflected interfering rays to pass straight through into the travelling microscope.',
  },
  {
    id: 'nr-6',
    concept: 'Formula & Units',
    difficulty: 'Intermediate',
    question: 'How is the radius of curvature R obtained from the graph of Dₙ² versus n?',
    answer:
      'From Dₙ² = 4 n λ R, plotting Dₙ² (on y-axis) against dark ring number n (on x-axis) yields a straight line with slope m = 4λR. Therefore, R = m / (4λ), converting λ and m into consistent length units.',
  },
  {
    id: 'nr-7',
    concept: 'Difference Method',
    difficulty: 'Intermediate',
    question: 'Why is the formula R = (Dₙ₊ₚ² − Dₙ²) / (4pλ) preferred over a single ring formula in real labs?',
    answer:
      'If a tiny dust speck or slight elastic flattening prevents exact point contact (t₀ ≠ 0), every ring shifts by a constant offset in Dₙ². Subtracting Dₙ² from Dₙ₊ₚ² cancels this constant offset and eliminates zero-order indexing error.',
  },
  {
    id: 'nr-8',
    concept: 'Medium Dependence',
    difficulty: 'Conceptual',
    question: 'What happens to the ring diameters if a transparent liquid of refractive index µ is placed between the lens and glass plate?',
    answer:
      'Optical path difference increases by a factor of µ, so Dₙ² = 4nλR / µ. Every ring diameter shrinks by a factor of 1/√µ, giving a practical method to measure refractive index µ of a liquid.',
  },
  {
    id: 'nr-9',
    concept: 'Transmitted Light',
    difficulty: 'Conceptual',
    question: "How would the central spot look if Newton's rings were observed in transmitted light instead of reflected light?",
    answer:
      'In transmitted light there is no odd number of dense-medium reflections, so the π phase shift is absent. The central spot therefore appears bright—the exact complement of the reflected-light pattern.',
  },
  {
    id: 'nr-10',
    concept: 'White Light',
    difficulty: 'Intermediate',
    question: 'What is observed if the monochromatic sodium lamp is replaced by white light?',
    answer:
      'Each wavelength forms its own concentric ring pattern with different diameters (D ∝ √λ). Near the center only a few colored fringes appear before overlapping into uniform white illumination at higher orders.',
  },
]
