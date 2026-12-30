import { icon } from './icons'

type Theme = "light" | "dark";
let context: AudioContext | undefined;

function playPop(theme: Theme) {
  const dark = theme === "dark";
  const duration = dark ? 0.16 : 0.11;
  context ??= new AudioContext();
  const audio = context;
  const start = audio.currentTime;
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  tone.type = "sine";
  tone.frequency.setValueAtTime(dark ? 680 : 340, start);
  tone.frequency.exponentialRampToValueAtTime(dark ? 310 : 860, start + 0.038);
  tone.frequency.exponentialRampToValueAtTime(
    dark ? 190 : 630,
    start + duration - 0.015,
  );
  volume.gain.setValueAtTime(0, start);
  volume.gain.linearRampToValueAtTime(0.12, start + 0.006);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  tone.connect(volume).connect(audio.destination);
  tone.start(start);
  tone.stop(start + duration + 0.005);
}

export function bindTheme(button: HTMLElement) {
  const root = document.documentElement
  function render() {
    const dark = root.dataset.theme === 'dark'
    button.innerHTML = icon(dark ? 'moon' : 'sun')
    button.title = dark ? 'Activar modo claro' : 'Activar modo oscuro'
    button.setAttribute('aria-label', button.title)
    const shortcut = button.getAttribute('aria-keyshortcuts')
    if (shortcut) button.title += ' · ' + shortcut
  }
  render()
  button.onclick = () => {
    const theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
    const apply = () => {
      root.dataset.theme = theme
      render()
    }
    if (document.startViewTransition && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      document.startViewTransition(apply)
    } else {
      apply()
    }
    try { localStorage.setItem('theme', theme) } catch { /* Storage may be disabled. */ }
    if (window.AudioContext) playPop(theme)
  }
}
