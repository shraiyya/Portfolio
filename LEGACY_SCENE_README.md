# Shreya Pawaskar · Interactive portfolio

[Explore the islands](https://shraiyya.github.io/Portfolio/) · [AWS writing](https://shraiyya.github.io/Portfolio/#writing) · [Projects](https://shraiyya.github.io/Portfolio/#projects)

An original Three.js coastal map with a plane, a lighthouse and an arcade. Use the left and right arrow keys to fly between stops. Select a landmark or use the page navigation to read the corresponding section.

The static site uses local fonts and a bundled renderer. All links, writing, experience and projects remain available without WebGL. The claims example is fictional and runs entirely in the browser.

## Development

Serve the repository root with a local HTTP server to preview the site. The editable scene is in `src/islands.js`. Install the locked dependencies with `npm ci`, then run `npm run build` to regenerate `world.js`. Update text and styles in `index.html`, `portfolio.css` and `cube.css`.

See [NOTICE.txt](NOTICE.txt) for the Three.js and font licenses.
