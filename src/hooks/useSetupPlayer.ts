import { useCallback, useEffect, useRef } from "react";
import { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from "expo-audio";
import type { AudioPlayer, AudioStatus } from "expo-audio";

import { usePlayerStore, useCurrentEpisode, selectHasNext } from "../store/playerStore";

export type UseSetupPlayerResult = {
  /** Instância única do expo-audio. */
  player: AudioPlayer;
  /** Status ao vivo (currentTime, duration, isLoaded, didJustFinish...). */
  status: AudioStatus;
  /** Segundos! expo-audio seekTo é em segundos (não ms). */
  seekTo: (seconds: number) => void;
  /** 1 / 1.5 / 2 ... */
  setPlaybackRate: (rate: number) => void;
};

/**
 * Fase 2 #3 — `useSetupPlayer`: cria UM player global e sincroniza com o Zustand.
 *  - fonte = episode.url atual (replace; não vaza memória ao trocar episódio)
 *  - isPlaying <-> player.play()/pause()
 *  - didJustFinish -> playNext() (loop/shuffle) ou clearPlayer()
 *  - setAudioModeAsync no mount
 *  - expõe seekTo(seconds) e setPlaybackRate
 */
export function useSetupPlayer(): UseSetupPlayerResult {
  const player = useAudioPlayer(); // instanciado uma vez
  const status = useAudioPlayerStatus(player);

  const episode = useCurrentEpisode();
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const playbackRate = usePlayerStore((s) => s.playbackRate);

  const url = episode?.url ?? null;

  // ---- audio mode (mount) ----
  useEffect(() => {
    void setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: "duckOthers",
      shouldRouteThroughEarpiece: false,
    });
  }, []);

  // ---- fonte atual ----
  useEffect(() => {
    if (!url) return;
    player.replace({ uri: url });
    // após trocar a source, retoma se estiver tocando
    if (usePlayerStore.getState().isPlaying) player.play();
  }, [url, player]);

  // ---- isPlaying <-> play/pause ----
  useEffect(() => {
    if (!episode) {
      player.pause();
      return;
    }
    if (isPlaying) player.play();
    else player.pause();
  }, [isPlaying, episode, player]);

  // ---- velocidade ----
  useEffect(() => {
    player.setPlaybackRate(playbackRate);
  }, [playbackRate, player]);

  // ---- didJustFinish ----
  const didJustFinish = status.didJustFinish;
  const handledFinishRef = useRef(false);
  useEffect(() => {
    if (!didJustFinish) {
      handledFinishRef.current = false;
      return;
    }
    if (handledFinishRef.current) return; // evita disparo duplo
    handledFinishRef.current = true;

    const s = usePlayerStore.getState();
    const hasNext = selectHasNext(s);
    const single = s.episodeList.length <= 1;

    if (hasNext) {
      if (s.isLooping && single) {
        // repete o mesmo episódio
        player.seekTo(0);
        player.play();
        s.setPlayingState(true);
      } else {
        s.playNext(); // respeita shuffle/loop
      }
    } else {
      s.clearPlayer(); // fim da fila sem loop
    }
  }, [didJustFinish, player]);

  // ---- API ----
  const seekTo = useCallback(
    (seconds: number) => {
      const dur = player.duration;
      const clamped = Math.max(0, Math.min(seconds, Number.isFinite(dur) ? dur : seconds));
      void player.seekTo(clamped); // SEGUNDOS
      // se estava no fim, volta a tocar
      if (usePlayerStore.getState().isPlaying) player.play();
    },
    [player],
  );

  const setPlaybackRate = useCallback(
    (rate: number) => {
      usePlayerStore.getState().setPlaybackRate(rate);
      player.setPlaybackRate(rate);
    },
    [player],
  );

  return { player, status, seekTo, setPlaybackRate };
}
