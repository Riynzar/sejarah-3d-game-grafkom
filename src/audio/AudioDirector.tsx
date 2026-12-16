import { useEffect } from 'react';
import { getActiveRoom, useGameStore } from '../store/useGameStore';
import { initAudio, setAmbience, stopRadio, type AmbienceKind, type Mood } from './engine';
import { prefetchVoices, stopSpeaking } from './voice';
import { speakerId } from '../data/characterModels';
import type { RoomDef } from '../data/types';

function ambienceOf(room: RoomDef): AmbienceKind {
  if (room.era === 'now') return 'museum';
  const { outdoor, timeOfDay } = room.theme;
  if (timeOfDay === 'dawn') return 'dawn';
  if (timeOfDay === 'night') return outdoor ? 'night_out' : 'night_in';
  return outdoor ? 'day_out' : 'day_in';
}

function moodOf(room: RoomDef): Mood {
  const t = room.mechanic.type;
  if (t === 'stealth_tune' || t === 'stealth_escort' || t === 'reach_point' || t === 'typing_spam') return 'tense';
  if (t === 'rhythm_action' || t === 'cutscene_only') return 'solemn';
  return 'calm';
}

/** Mengatur suara latar sesuai babak, dan membuka kunci audio peramban pada interaksi pertama. */
export function AudioDirector() {
  const screen = useGameStore((s) => s.screen);
  const room = useGameStore(getActiveRoom);
  const roomRunId = useGameStore((s) => s.roomRunId);

  useEffect(() => {
    const unlock = () => initAudio();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  useEffect(() => {
    if (screen !== 'playing' || !room) {
      setAmbience(null);
      stopRadio();
      stopSpeaking();
      return;
    }
    setAmbience(ambienceOf(room), moodOf(room));
    // Muat rekaman suara cutscene babak ini lebih dulu supaya tidak tersendat
    const name = useGameStore.getState().playerName;
    const lines: { text: string; who: string }[] = [];
    for (const st of [...(room.intro ?? []), ...(room.outro ?? [])]) {
      if (st.kind === 'latar') lines.push({ text: st.text, who: 'narrator' });
      else if (st.kind === 'monolog') lines.push({ text: st.text, who: 'raka' });
      else if (st.kind === 'line') lines.push({ text: st.text, who: speakerId(st.speaker, st.npcId) ?? 'narrator' });
      else if (st.kind === 'shot' && st.text)
        lines.push({ text: st.text, who: st.monolog ? 'raka' : (speakerId(st.speaker ?? '', st.npcId) ?? 'narrator') });
    }
    prefetchVoices(lines.map((l) => ({ ...l, text: l.text.split('{nama}').join(name) })));
  }, [screen, room, roomRunId]);

  return null;
}
