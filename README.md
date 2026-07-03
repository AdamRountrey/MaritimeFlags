# Maritime Flag Trainer

A browser-based quiz for learning maritime signal flags and related U.S. marine signals.

Live app: https://adamrountrey.github.io/MaritimeFlags/

## Features

- Single-flag drill for International Code of Signals letter flags.
- Flag-word drill where words are spelled with signal flags.
- Numeral and code flag drill for ICS numeral pennants, substitute flags, and the code/answer pennant.
- U.S. navigation signal drill for buoys, daybeacons, regulatory markers, mooring buoys, and chart symbols.
- U.S. weather display drill for coastal warning flags and night light signals.
- Local progress tracking with accuracy, speed, streak, and readiness metrics.

## Run Locally

```bash
npm install
npm run dev
```

Open the local Vite URL shown in the terminal, usually:

```text
http://127.0.0.1:5174/
```

## Build

```bash
npm run build
```

The production build is written to `dist/`.

## Sources And Attribution

- International Code of Signals letter, numeral, substitute, and code flag images are loaded from Wikimedia Commons.
- U.S. navigation-aid images and chart symbols are from NOAA Coast Survey materials.
- U.S. coastal weather warning displays are based on the National Weather Service Coastal Warning Display Program.

This repository's application code is licensed under the MIT License. Third-party imagery and reference materials remain under their respective source terms.
