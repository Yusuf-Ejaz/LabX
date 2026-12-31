# LabX — MANUU Virtual Physics Lab

An interactive, responsive virtual physics laboratory web application built for **MANUU B.Tech CS first-semester** students using **React**, **Vite**, **TypeScript**, and **Tailwind CSS**.

Every measurement is generated deterministically from grounded physical equations with stated instrument resolution (least count), zero random/fabricated noise, explicit model assumptions, and CSV lab record export.

## Complete Syllabus Experiments (8 of 8 Live)

| Code | Experiment | Route | Status |
| :--- | :--- | :--- | :--- |
| `PHY-101` | **Newton's Rings** (Radius of Curvature of a Plano-Convex Lens) | `#/experiments/newtons-rings` | Live |
| `PHY-102` | **Optical Fibre Numerical Aperture** | `#/experiments/optical-fibre-na` | Live |
| `PHY-103` | **PN Junction Diode V-I Characteristics** | `#/experiments/pn-junction-diode` | Live |
| `PHY-104` | **Planck's Constant using Photocell** | `#/experiments/plancks-constant` | Live |
| `PHY-105` | **Thermistor Characteristics** | `#/experiments/thermistor-characteristics` | Live |
| `PHY-106` | **Specific Rotation using Polarimeter** | `#/experiments/polarimeter-specific-rotation` | Live |
| `PHY-107` | **Semiconductor Energy Gap** | `#/experiments/semiconductor-energy-gap` | Live |
| `PHY-108` | **Laser Wavelength using Diffraction Grating** | `#/experiments/laser-diffraction-grating` | Live |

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
  components/     # Reusable lab shell, header, LabX dashboard, meters, sliders, guided banner
  experiments/
    newtons-rings/
    optical-fibre/
    pn-junction/
    plancks-constant/
    thermistor/
    polarimeter/
    energy-gap/
    laser-diffraction/
```
