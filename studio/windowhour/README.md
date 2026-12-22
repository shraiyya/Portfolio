# Windowhour

A desk-placement experiment for apartment tours. Compare how a window bearing or a furniture move changes the time your laptop spends in direct sun.

## Reproduce a study

Start with Sunnyvale on December 21, facing south, desk centre 1.9 m from the window and 2.5 m from the left wall. At solar noon the desk is lit. The model estimates 5.25 hours across 96 samples. Rotate the window to north and the estimate falls to zero. Scrub through solar time, switch views or change the date. Export to JSON for the input geometry and 96 boolean observations.

## Geometry

The room is 5 m wide and 4 m deep. The window lies at y = 0, spans x = 1 to 4 m and z = 0.8 to 2.4 m. The desk centre is 0.75 m above the floor. Bearings run clockwise from true north.

Solar declination is approximated as 23.44° × sin(2π(day − 81)/365). Below-horizon and rear-facing rays are rejected. For a point (x, y, z), the window intersection is (x + y × side/front, z + y × up/front). Direct light requires both coordinates inside the aperture.

The floor uses a 125 × 100 grid. Adjacent lit samples become spans to reduce SVG node count. The renderer projects world coordinates into two orthographic views. Desk exposure is independent of floor resolution.

## Limits

Each lit sample counts as 15 minutes. Solar time omits longitude corrections, time zones and daylight saving. The model uses a fixed 2026 calendar and ignores clouds, obstructions, reflections and furniture shadows. Estimates describe geometry only.

## Running and testing

Save **index.html** locally and open it in a current desktop browser. The entire app is in one file for offline demos. No package installation, credentials, network calls or backend. To host your own copy, serve this directory on a static host.

With Node 20+ installed, run `node test.cjs` from this directory. Tests extract the pure model from the local HTML and exercise it without a DOM. Only run tests from a trusted checkout. The browser UI and download behaviour require separate smoke checks.

## Architecture and privacy

The HTML combines responsive styles, controls, a pure computation block between the MODEL markers, and browser handlers for rendering and downloads. Inputs stay in browser memory. Reload to clear the state. Save the export before closing the tab.
