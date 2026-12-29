# 006 — Keep the graph, grid and minimap together

Reviewed at `b986d54` · Medium · Interruptibility and performance · Token Explorer graph

## Problem and evidence

During Zoom and Fit, [GraphCanvas](../app/cosmos/GraphCanvas.tsx#L356) moved the world over 200 ms. The grid and [viewport rectangle](../app/cosmos/GraphCanvas.tsx#L523) jumped to the destination. The old rectangle used `width={w / zoom}`. Interpolating the endpoint widths would still be inaccurate midway through a large zoom.

Opening a sheet for the current mobile token passed `details={details}` to the camera. [GraphLayer](../app/cosmos/GraphLayer.tsx#L270) could hide all vertical connections for 144 ms and fade them back for 120 ms, even though no cards moved.

## Target and implementation

1. Only the desktop inspector affects the [canvas bounds](../app/cosmos/TokenGraph.tsx#L207). Do not start a new layout for an overlaid mobile sheet.
2. Reuse the [200 ms camera easing](../app/cosmos/token-graph.css#L329) on the clipped grid and viewport. Interpolate one registered zoom value on the SVG rectangle. Apply its reciprocal to the translated rectangle so its origin and size follow the displayed camera.
3. Keep the existing handoff to drag, wheel and pinch. No new JavaScript frame loop. Keyboard input and reduced motion set the final coordinates immediately. Keep transitions between different graph layouts separate.

## Verification

In [token-graph.spec.ts](../tests/token-graph.spec.ts#L642), stop 35 ms into a zoom. The world scale times the minimap scale must be one, and the grid x position must match the translation. Drag immediately. Open the current token on a touch viewport and check the connections stay visible.

The grid requires repainting. Before adding it, a local 390 × 844 Chrome trial with 46 nodes and 4× CPU throttling sampled six alternating button zooms. Both the original and the grid trial yielded 84 frame intervals, none above 22 ms. This checks one emulated case. Physical phone GPU and battery cost remain unmeasured.
