# audiocutter.online — embed demos

Working examples of embedding the [audiocutter.online](https://audiocutter.online) audio editor into your own site over the postMessage API.

**Live demo:** [alex-chuev.github.io/audiocutter-embed](https://alex-chuev.github.io/audiocutter-embed/)

About embedding: [audiocutter.online/embed/](https://audiocutter.online/embed/)

Documentation: [audiocutter.online/docs/](https://audiocutter.online/docs/)

Two integration styles are demonstrated ([live demos](https://alex-chuev.github.io/audiocutter-embed/)):

- **[Popup embed](https://alex-chuev.github.io/audiocutter-embed/popup.html)** — `window.open` opens the editor in a separate window; it closes itself after saving and the player swaps to the edited audio.
- **[Inline iframe embed](https://alex-chuev.github.io/audiocutter-embed/iframe.html)** — the editor opens in a compact iframe below the player and collapses again once the edited audio comes back.

## How it works

Both demos speak the same protocol with the editor at [`https://audiocutter.online/import/`](https://audiocutter.online/import/):

1. Editor → host: `{ source: 'audiocutter', type: 'ready' }`
2. Host → editor: `{ type: 'session', manifest }` with `session.output.mode: 'postmessage'`
3. Editor → host: `{ source: 'audiocutter', type: 'result', audio: Blob, … }`

The editor times out after 30 s if no audio arrives. Full documentation: [audiocutter.online/docs/](https://audiocutter.online/docs/) · [audiocutter.online/llms.txt](https://audiocutter.online/llms.txt).

## Running locally

Plain HTML/CSS/JS — no build step. Serve the repo root with any static server
(the demos fetch audio files, so `file://` won't work):

```sh
npm start        # npx serve .
```

## Project structure

- `index.html` — demo hub, links to both embeds
- `popup.html` + `js/popup.js` — `window.open` embed
- `iframe.html` + `js/iframe.js` — inline iframe embed
- `js/theme.js` — light/dark/system theme switching (`dark` class on `<html>`, persisted in `localStorage`)
- `css/demo.css` — styles and theme tokens for both themes
