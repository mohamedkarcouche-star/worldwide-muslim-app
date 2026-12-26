import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

export type EngineEvent = 'playing' | 'paused' | 'ended' | 'error';
export interface Engine {
  load: (source: string | number, meta: { title: string; artist: string }, next: string | null) => void;
  resume: () => void;
  pause: () => void;
  stop: () => void;
  unlock: () => void;
}

export function createEngine(emit: (e: EngineEvent) => void): Engine {
  let player: AudioPlayer | null = null;
  const ensure = () => {
    if (player) return player;
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => {});
    player = createAudioPlayer(null);
    let wasPlaying = false;
    player.addListener('playbackStatusUpdate', (st) => {
      if (st.error) emit('error');
      else if (st.didJustFinish) emit('ended');
      else if (st.playing && !st.isBuffering) emit('playing');
      else if (wasPlaying && !st.playing && !st.isBuffering && st.isLoaded && st.currentTime < st.duration - 0.3) emit('paused');
      wasPlaying = st.playing;
    });
    return player;
  };
  return {
    load(source, meta) {
      const p = ensure();
      p.replace(typeof source === 'number' ? source : { uri: source });
      p.play();
      p.setActiveForLockScreen(true, meta);
    },
    resume: () => player?.play(),
    pause: () => player?.pause(),
    stop() {
      player?.pause();
      player?.setActiveForLockScreen(false);
    },
    unlock() {},
  };
}
