---
'@emc-dev/ng-ui': minor
---

Add `ui-color-picker`: a form-control color picker with a CDK-anchored panel, hex/rgb/hsl output, optional alpha and presets.

The package now exports the color conversion layer used by the component: `parseColor`, `formatColor`, `rgbaToHsla` and `hslaToRgba`, alongside the existing contrast helpers. `parseHexColor` keeps its six-digit-only contract.
