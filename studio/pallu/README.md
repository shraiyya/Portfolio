# Pallu Studio

Turn a wedding reference photo into an editable colour brief. Choose Jade & marigold, swap the fabrics, then try a close crop of flowers or a sari. Adjust the embroidery and save an SVG with three hex codes.

## Model and trade-offs

The browser resamples a JPEG, PNG or WebP up to 12 MB to 64 × 64 pixels. It discards pixels with alpha at or below 128. The first visible pixel seeds a cluster. Each additional seed maximizes distance from the nearest centre. Twelve k-means iterations use squared RGB distance. Empty clusters retain their centres.

The largest cluster sets the lehenga, followed by the dupatta and embroidery. The vector illustration uses twelve individual skirt panels and repeating floral motifs. Only colour values enter the export. A serial number prevents stale image decodes from overwriting newer choices.

After decoding, time is O(NKI) for N ≤ 4096, K = 3 and I = 12. Large originals can still take memory to decode. Flat images can repeat swatches and backgrounds may dominate. This is a palette study without virtual fitting or face generation.

## Running and testing

Save **index.html** locally and open it in a current desktop browser. The entire app is in one file for offline demos. No package installation, credentials, network calls or backend. To host your own copy, serve this directory on a static host.

With Node 20+ installed, run `node test.cjs` from this directory. Tests extract the pure model from the local HTML and exercise it without a DOM. Only run tests from a trusted checkout. The browser UI and download behaviour require separate smoke checks.

## Architecture and privacy

The HTML combines responsive styles, controls, a pure computation block between the MODEL markers, and browser handlers for rendering and downloads. Inputs stay in browser memory. Reload to clear the state. Save the export before closing the tab.
