import type { Engine, EngineEvent } from './audioEngine';

/** Un seul élément audio : Safari n'autorise l'enchaînement que sur celui lancé par un toucher. */
export function createEngine(emit: (e: EngineEvent) => void): Engine {
  let audio: HTMLAudioElement | null = null;
  let preload: HTMLAudioElement | null = null;
  const play = () => {
    audio?.play().catch((e: Error) => {
      if (e.name === 'NotAllowedError') emit('paused');
    });
  };
  const ensure = () => {
    if (audio) return audio;
    audio = new Audio();
    audio.addEventListener('playing', () => emit('playing'));
    audio.addEventListener('pause', () => { if (!audio!.ended) emit('paused'); });
    audio.addEventListener('ended', () => emit('ended'));
    audio.addEventListener('error', () => { if (audio!.getAttribute('src')) emit('error'); });
    navigator.mediaSession?.setActionHandler('play', play);
    navigator.mediaSession?.setActionHandler('pause', () => audio?.pause());
    return audio;
  };
  return {
    load(url, meta, next) {
      const a = ensure();
      a.src = url;
      play();
      if (navigator.mediaSession) navigator.mediaSession.metadata = new MediaMetadata(meta);
      if (next) {
        preload ??= new Audio();
        preload.preload = 'auto';
        preload.src = next;
      }
    },
    resume: play,
    pause: () => audio?.pause(),
    stop() {
      audio?.pause();
      audio?.removeAttribute('src');
      preload?.removeAttribute('src');
    },
  };
}
