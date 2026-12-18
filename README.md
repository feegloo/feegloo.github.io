https://aleksanderfigiel.pl

## App support

- [Support form](https://aleksanderfigiel.pl/ios-breathing-support): app questions and feedback saved in Supabase. [Setup and data access](docs/support.md).

## Privacy policy

- [HRV Breathing & Meditation](https://aleksanderfigiel.pl/ios-breathing-privacy-policy): [policy maintenance](docs/breathing-privacy.md).

## Tutoriale

- [ChatGPT, własny plugin](https://aleksanderfigiel.pl/chatgpt-wlasny-plugin/): Hello World i widżet GitHub Actions przez własny serwer MCP.

- [Naprawa workflow z AI](https://aleksanderfigiel.pl/naprawa-workflow-z-ai/): dwie ścieżki zgłoszenia błędu GitHub Actions w ChatGPT oraz naprawa bezpośrednio w GitHub przez Fix with Copilot.

## UDID

- [UDID page and Safari return handling](docs/udid.md).


## Ad Hoc builds

- [App catalog](https://aleksanderfigiel.pl/builds/): icons, latest version/build and per-app installation history.
- `tools/builds_catalog.py` rebuilds the catalog from published metadata. Both central signing and Trichoscopy publication call it against the latest website revision.
- `builds/catalog.json` refreshes the app cards; static HTML also works without JavaScript.

## Portfolio

The home page is a responsive, dependency-free single-page portfolio. Commercial work is separated from the independent AI Engineering Lab.

- `index.html`: portfolio content and accessible concept illustrations
- `portfolio/styles.css`: portfolio layout and responsive styles
- `CV/index.html` and `cover-letter/index.html`: embedded original PDFs, with direct open links. `CV.html` remains a compatibility redirect.
- To add a real project screenshot, replace the relevant `project-visual` or `lab-visual` block with an image, keeping its surrounding container. Apply `class="project-screenshot"` and give it descriptive alt text. Store images in `portfolio/images/`. Do not replace the original PDFs when changing the portfolio.

