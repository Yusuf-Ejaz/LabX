# MANUU Virtual Physics Lab (LabX)

An interactive, responsive virtual physics laboratory web application built for **MANUU B.Tech CS first-semester** students using **React**, **Vite**, **TypeScript**, and **Tailwind CSS**.

Every measurement is generated deterministically from grounded physical equations with stated instrument resolution (least count), zero random/fabricated noise, explicit model assumptions, and CSV lab record export.

## Syllabus Experiments

| Code | Experiment | Route | Status |
| :--- | :--- | :--- | :--- |
| `PHY-101` | **Newton's Rings** (Radius of Curvature of a Plano-Convex Lens) | `#/experiments/newtons-rings` | Live |
| `PHY-102` | **Optical Fibre Numerical Aperture** | `#/experiments/optical-fibre-na` | Live |
| `PHY-103` | **PN Junction Diode V-I Characteristics** | `#/experiments/pn-junction-diode` | Live |
| `PHY-104` | **Planck's Constant using Photocell** | `#/experiments/plancks-constant` | Live |
| `PHY-105` | **Thermistor Characteristics** | `#/experiments/thermistor-characteristics` | Live |
| `PHY-106` | Specific Rotation using Polarimeter | — | Planned |
| `PHY-107` | Semiconductor Energy Gap | — | Planned |
| `PHY-108` | **Laser Wavelength using Diffraction Grating** | `#/experiments/laser-diffraction-grating` | Live |

## Implemented Experiments

### 1. Newton's Rings (`PHY-101`)
- Pixel-accurate two-beam interference canvas: $I(r) = I_0 \sin^2\!\left(\frac{\pi r^2}{\lambda R}\right)$ with wavelength-to-RGB rendering (`435–680 nm`).
- Interactive travelling microscope crosswire (`LC = 0.01 mm`) with `MSR + VSC × LC` vernier breakdown and click/drag alignment.
- Side-view optical bench schematic with clickable component inspector.
- Inline-editable observation table, difference-pair cross-check, least-squares $D_n^2$ vs $n$ regression with propagated uncertainty, formal result statement, CSV export, Guided/Free modes, theory, precautions, and viva questions.

### 2. PN Junction Diode V-I Characteristics (`PHY-103`)
- Safeguarded Newton-Raphson solver for the Shockley diode equation with bulk resistance $r_b$, parallel surface leakage $R_{\text{leak}}$, and temperature scaling $I_s(T)$ for Silicon (`1N4007`-class) and Germanium (`OA79`-class) presets.
- Interactive circuit diagram with live current-flow animation, dynamic depletion region width, EIA color-coded series resistor, and component inspector.
- Forward (`mA`) and reverse (`µA`) digital meters, observation tables, CSV export, live V-I graphs (Forward, Reverse, Combined dual-quadrant, and semi-log $\ln(I)$ vs $V_j$), knee voltage / dynamic resistance / ideality factor $\eta$ calculations, Guided/Free modes, theory, and viva questions.

## Local Development

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` — Start Vite development server
- `npm test` — Run unit and integration tests with Vitest
- `npm run lint` — Run Oxlint checks
- `npm run build` — Type-check with `tsc -b` and build production bundle to `dist/`
- `npm run preview` — Preview the production build locally

## Project Structure

```text
src/
  core/           # Shared experiment interfaces, registry, CSV & format utilities
  components/     # Reusable lab shell, header, dashboard, meters, sliders, guided banner
  experiments/
    newtons-rings/
    pn-junction/
```
