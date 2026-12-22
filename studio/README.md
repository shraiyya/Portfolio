# Interactive projects

Three offline browser applications. Each directory is independent and includes an illustrated or interactive interface, a reproducible example, model assumptions and tests.

| Project | Experiment | Export |
| --- | --- | --- |
| [Retry Lab](retrylab/) | Which tool call fails first under tighter retry and spend limits? | JSON event timelines |
| [Pallu Studio](pallu/) | Can three colours from a reference photo drive a bridal design? | Editable SVG |
| [Windowhour](windowhour/) | How does desk placement affect direct sunlight across a day? | JSON with 96 observations |

## Open a demo

Open the project folder, select **index.html**, download the raw file and open it in a modern browser. GitHub's source viewer shows the code. All scripts and styles are inline. Use sample inputs or redacted data only.

For a local checkout with Git and Node 20+:

```sh
git clone --single-branch --branch studio/interactive-projects https://github.com/shraiyya/Portfolio.git portfolio-studio
cd portfolio-studio
node studio/pallu/test.cjs
node studio/windowhour/test.cjs
node studio/retrylab/test.cjs
```

## Release checks

- **Pallu Studio** — swap two swatches, upload a small photo and confirm that the saved design opens as SVG with matching hex codes.
- **Windowhour** — compare south and north on the default winter date. Check that the export contains 96 samples.
- **Retry Lab** — increase retries from one to two. Check for a completed run with 300 ms added delay. Invalid JSON should leave the last valid run intact.

To publish independently, copy each application's index.html to its own static directory. No backend, private API keys, build system or domain registration is required. No live hosting URL is assumed here.
