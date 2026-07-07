/*
 * audiocutter.online embed demo — popup (window.open)
 *
 * Opens the editor in a popup window and talks to it over postMessage:
 *
 *   editor -> host : { source: 'audiocutter', type: 'ready' }
 *   host -> editor : { type: 'session', manifest: {...} }
 *   editor -> host : { source: 'audiocutter', type: 'result', audio: Blob, ... }
 *
 * Docs: https://audiocutter.online/llms.txt
 */

const EDITOR_URL = 'https://audiocutter.online/import/';
const EDITOR_ORIGIN = 'https://audiocutter.online';
const OUTPUT_FORMAT = 'mp3';
const FILENAME = 'track-a.mp3';

const audio = document.getElementById('audio');
const statusEl = document.getElementById('status');
const editButton = document.getElementById('edit');

let popup = null; // the editor window we're talking to
let resultUrl = null; // object URL of the last edited blob, so we can revoke it

function setStatus(text, kind = '') {
  statusEl.textContent = text;
  statusEl.className = kind ? `status ${kind}` : 'status';
}

/**
 * The `session` message that loads `file` into the editor and asks for the
 * edited audio to be posted back here. (A bare `audio` message would only load
 * the file; `session.output` is what makes the editor return the result.)
 */
function sessionMessage(file) {
  return {
    type: 'session',
    manifest: {
      version: 2,
      project: {
        files: [{ id: 'clip', file }],
        fragments: [{ id: 'f1', fileId: 'clip' }],
      },
      session: {
        output: {
          mode: 'postmessage',
          format: OUTPUT_FORMAT,
          targetOrigin: location.origin,
        },
      },
    },
  };
}

/** The audio currently in the player, as a File to hand to the editor. */
async function currentAudioAsFile() {
  const response = await fetch(audio.currentSrc || audio.src);
  const blob = await response.blob();
  return new File([blob], FILENAME, { type: blob.type || 'audio/mpeg' });
}

const POPUP_WIDTH = 960;
const POPUP_HEIGHT = 640;

// Window features that center a POPUP_WIDTH x POPUP_HEIGHT popup over the
// current window — correct even with the browser on a second monitor.
function centeredPopupFeatures() {
  const screenX = window.screenLeft ?? window.screenX;
  const screenY = window.screenTop ?? window.screenY;
  const viewW = window.innerWidth ?? document.documentElement.clientWidth;
  const viewH = window.innerHeight ?? document.documentElement.clientHeight;
  const left = screenX + (viewW - POPUP_WIDTH) / 2;
  const top = screenY + (viewH - POPUP_HEIGHT) / 2;
  return `width=${POPUP_WIDTH},height=${POPUP_HEIGHT},left=${left},top=${top}`;
}

// Open the editor. window.open must run synchronously inside the click handler
// (no await before it) or the popup is blocked.
editButton.addEventListener('click', () => {
  popup = window.open(EDITOR_URL, 'audiocutter_editor', centeredPopupFeatures());
  if (!popup) {
    setStatus('Blocked — allow popups', 'err');
    return;
  }
  setStatus('Opening editor…');
});

window.addEventListener('message', async (event) => {
  if (event.origin !== EDITOR_ORIGIN) return;
  if (event.source !== popup) return;

  const message = event.data;
  if (!message || message.source !== 'audiocutter') return;

  // Editor is ready — send it the audio and request the result back.
  if (message.type === 'ready') {
    try {
      const file = await currentAudioAsFile();
      popup.postMessage(sessionMessage(file), EDITOR_ORIGIN);
      setStatus('Editing…');
    } catch (err) {
      setStatus('Could not read audio', 'err');
      console.error(err);
    }
    return;
  }

  // Edited audio arrived — play it, then close the editor.
  if (message.type === 'result') {
    const { audio: blob } = message;
    if (!(blob instanceof Blob)) {
      setStatus('Bad result', 'err');
      return;
    }
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    resultUrl = URL.createObjectURL(blob);

    audio.src = resultUrl;
    audio.load();
    audio.play().catch(() => { /* autoplay may be blocked; player is ready */ });

    setStatus(`Edited · ${Math.round(blob.size / 1024)} KB`, 'edited');
    if (popup && !popup.closed) popup.close();
    popup = null;
  }
});
