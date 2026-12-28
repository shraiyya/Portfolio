# Shreya Pawaskar · Applied AI portfolio

[Published portfolio](https://shraiyya.github.io/Portfolio/) · [GitHub profile](https://github.com/shraiyya) · [LinkedIn](https://www.linkedin.com/in/shreya-pawaskar/)

The portfolio connects my work as an AI/ML Consultant at AWS with interactive engineering projects. It includes both AWS Machine Learning Blog articles and a fictional claims example.

## Run locally

From the repository root, run `python3 -m http.server 8080`. Open `http://localhost:8080/#projects` and expand MentorHub, Carify, or Portfolio Builder. Each demo opens inline and as a full page. Demo snapshots run on browser code and require no accounts, API keys, or employer access.

- **MentorHub** matches a fictional student with mentors and supports session planning and follow-up.
- **Carify** compares estimated five-year ownership costs using EPA efficiency records and buyer assumptions.
- **Portfolio Builder** compares pasted resume evidence with a job posting and exports a portfolio after review.

The project case studies link to the original repositories. They identify the original contributors and explain the 2026 AI-assisted changes. The source projects contain their evaluated fixtures and product documentation.

## Architecture

```mermaid
flowchart LR
  Pages[Static HTML and CSS] --> Scene[Three.js map and project navigation]
  Pages --> Content[Case studies and AWS articles]
  Content --> Demos[Browser app previews]
  Demos --> Data[Local rules and approved demo data]
```

The editable scene lives in `src/islands.js`. Run `npm ci` and `npm run build` to regenerate `world.js`. The page content and links work without WebGL.

Run `python3 scripts/check_site.py` to check local links, asset paths, inline JavaScript, role copy, and both AWS article links. See [NOTICE.txt](NOTICE.txt) for renderer and font licenses.

## Deployment

The public portfolio is hosted on GitHub Pages. The default branch contains the deployed static assets. GitHub Actions validates the build and local links on pushes and pull requests.

## Interactive navigation

Use the left and right arrow keys to fly between landmarks, or select a landmark directly. The page navigation also reaches every content section.

The site includes day and night views, a pause control, and responsive layouts. Content remains available without WebGL.
