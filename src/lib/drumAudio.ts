import { DRUM_PARTS, type DrumMeasure, type DrumPartId, type DrumTrack } from '../types/drum';

class DrumAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (!this.noiseBuffer && this.ctx) {
      const bufferSize = this.ctx.sampleRate * 1.0;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  playPart(part: DrumPartId, volume = 0.85): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const gainVal = Math.max(0, Math.min(1.5, volume));

    switch (part) {
      case 'kick': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(145, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
        gain.gain.setValueAtTime(0.95 * gainVal, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
        break;
      }
      case 'snare': {
        if (this.noiseBuffer) {
          const noise = ctx.createBufferSource();
          noise.buffer = this.noiseBuffer;
          const filter = ctx.createBiquadFilter();
          filter.type = 'highpass';
          filter.frequency.setValueAtTime(1100, now);
          const nGain = ctx.createGain();
          nGain.gain.setValueAtTime(0.65 * gainVal, now);
          nGain.gain.exponentialRampToValueAtTime(0.01, now + 0.16);
          noise.connect(filter).connect(nGain).connect(ctx.destination);
          noise.start(now);
          noise.stop(now + 0.17);
        }
        const osc = ctx.createOscillator();
        const oGain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(195, now);
        osc.frequency.exponentialRampToValueAtTime(105, now + 0.08);
        oGain.gain.setValueAtTime(0.45 * gainVal, now);
        oGain.gain.exponentialRampToValueAtTime(0.01, now + 0.11);
        osc.connect(oGain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.12);
        break;
      }
      case 'hihat': {
        if (this.noiseBuffer) {
          const noise = ctx.createBufferSource();
          noise.buffer = this.noiseBuffer;
          const filter = ctx.createBiquadFilter();
          filter.type = 'highpass';
          filter.frequency.setValueAtTime(7200, now);
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.38 * gainVal, now);
          gain.gain.exponentialRampToValueAtTime(0.005, now + 0.065);
          noise.connect(filter).connect(gain).connect(ctx.destination);
          noise.start(now);
          noise.stop(now + 0.07);
        }
        break;
      }
      case 'crash': {
        if (this.noiseBuffer) {
          const noise = ctx.createBufferSource();
          noise.buffer = this.noiseBuffer;
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(4800, now);
          filter.Q.setValueAtTime(0.7, now);
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.5 * gainVal, now);
          gain.gain.exponentialRampToValueAtTime(0.005, now + 0.55);
          noise.connect(filter).connect(gain).connect(ctx.destination);
          noise.start(now);
          noise.stop(now + 0.58);
        }
        break;
      }
      case 'hiTom': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(185, now);
        osc.frequency.exponentialRampToValueAtTime(98, now + 0.16);
        gain.gain.setValueAtTime(0.7 * gainVal, now);
        gain.gain.exponentialRampToValueAtTime(0.005, now + 0.19);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.2);
        break;
      }
      case 'floorTom': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(118, now);
        osc.frequency.exponentialRampToValueAtTime(62, now + 0.2);
        gain.gain.setValueAtTime(0.78 * gainVal, now);
        gain.gain.exponentialRampToValueAtTime(0.005, now + 0.24);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.25);
        break;
      }
    }
  }

  playMetronome(accent = false, volume = 0.65): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(accent ? 1320 : 880, now);
    gain.gain.setValueAtTime(0.32 * volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  playMeasureStep(measure: DrumMeasure, stepIndex: number, drumVolume = 0.85): void {
    (Object.keys(measure.steps) as DrumPartId[]).forEach((part) => {
      if (measure.steps[part][stepIndex]) {
        this.playPart(part, drumVolume);
      }
    });
  }
}

export const drumAudio = new DrumAudioEngine();

function encodeVarLen(value: number): number[] {
  let buffer = value & 0x7f;
  const bytes: number[] = [];
  while ((value >>= 7) > 0) {
    buffer <<= 8;
    buffer |= (value & 0x7f) | 0x80;
  }
  while (true) {
    bytes.push(buffer & 0xff);
    if (buffer & 0x80) buffer >>= 8;
    else break;
  }
  return bytes;
}

export function downloadMidiFile(track: DrumTrack): void {
  const ppq = 480;
  const sixteenthTicks = ppq / 4;
  const tempoMicros = Math.round(60_000_000 / Math.max(40, track.bpm));

  const events: number[] = [
    0x00, 0xff, 0x51, 0x03,
    (tempoMicros >> 16) & 0xff,
    (tempoMicros >> 8) & 0xff,
    tempoMicros & 0xff,
  ];

  let pendingDelta = 0;

  track.measures.forEach((measure) => {
    for (let step = 0; step < 16; step++) {
      const activeNotes = DRUM_PARTS.filter((part) => measure.steps[part.id][step]).map(
        (part) => part.midiNote,
      );

      if (activeNotes.length === 0) {
        pendingDelta += sixteenthTicks;
      } else {
        activeNotes.forEach((note, idx) => {
          events.push(...encodeVarLen(idx === 0 ? pendingDelta : 0), 0x99, note, 100);
        });
        pendingDelta = 0;
        activeNotes.forEach((note, idx) => {
          events.push(...encodeVarLen(idx === 0 ? Math.floor(sixteenthTicks / 2) : 0), 0x89, note, 0);
        });
        pendingDelta = Math.ceil(sixteenthTicks / 2);
      }
    }
  });

  events.push(0x00, 0xff, 0x2f, 0x00);

  const trackLen = events.length;
  const header = [
    0x4d, 0x54, 0x68, 0x64,
    0x00, 0x00, 0x00, 0x06,
    0x00, 0x00, 0x00, 0x01,
    (ppq >> 8) & 0xff, ppq & 0xff,
    0x4d, 0x54, 0x72, 0x6b,
    (trackLen >> 24) & 0xff,
    (trackLen >> 16) & 0xff,
    (trackLen >> 8) & 0xff,
    trackLen & 0xff,
  ];

  const blob = new Blob([new Uint8Array([...header, ...events])], { type: 'audio/midi' });
  triggerDownload(blob, `${track.artist}-${track.title}.mid`);
}

export function downloadMusicXmlFile(track: DrumTrack): void {
  const measuresXml = track.measures
    .map((m) => {
      const notesXml: string[] = [];
      for (let step = 0; step < 16; step++) {
        const hit = DRUM_PARTS.find((part) => m.steps[part.id][step]);
        if (hit) {
          notesXml.push(
            `<note><unpitched><display-step>C</display-step><display-octave>5</display-octave></unpitched><duration>1</duration><type>16th</type><instrument id="${hit.id}" /></note>`,
          );
        } else {
          notesXml.push('<note><rest/><duration>1</duration><type>16th</type></note>');
        }
      }
      return `<measure number="${m.number}">${
        m.number === 1
          ? '<attributes><divisions>4</divisions><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>percussion</sign></clef></attributes>'
          : ''
      }${notesXml.join('')}</measure>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 3.1 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">
<score-partwise version="3.1">
  <work><work-title>${track.artist} - ${track.title}</work-title></work>
  <part-list><score-part id="P1"><part-name>Drums (${track.bpm} BPM)</part-name></score-part></part-list>
  <part id="P1">${measuresXml}</part>
</score-partwise>`;

  const blob = new Blob([xml], { type: 'application/vnd.recordare.musicxml+xml' });
  triggerDownload(blob, `${track.artist}-${track.title}.musicxml`);
}

export function downloadPracticeClickWav(track: DrumTrack): void {
  const sampleRate = 22050;
  const previewMeasures = track.measures.slice(0, 8);
  const stepDurSec = 60 / track.bpm / 4;
  const totalSamples = Math.max(sampleRate, Math.floor(previewMeasures.length * 16 * stepDurSec * sampleRate));
  const pcm = new Float32Array(totalSamples);

  previewMeasures.forEach((m, mIdx) => {
    for (let s = 0; s < 16; s++) {
      const startSample = Math.floor((mIdx * 16 + s) * stepDurSec * sampleRate);
      if (s % 4 === 0) {
        const freq = s === 0 ? 1200 : 850;
        const clickLen = Math.floor(0.03 * sampleRate);
        for (let i = 0; i < clickLen && startSample + i < totalSamples; i++) {
          const env = Math.exp(-i / (0.008 * sampleRate));
          pcm[startSample + i] += 0.35 * env * Math.sin((2 * Math.PI * freq * i) / sampleRate);
        }
      }
      if (m.steps.kick[s]) {
        const kickLen = Math.floor(0.09 * sampleRate);
        for (let i = 0; i < kickLen && startSample + i < totalSamples; i++) {
          const env = Math.exp(-i / (0.03 * sampleRate));
          pcm[startSample + i] += 0.45 * env * Math.sin((2 * Math.PI * 65 * i) / sampleRate);
        }
      }
      if (m.steps.snare[s]) {
        const snareLen = Math.floor(0.07 * sampleRate);
        for (let i = 0; i < snareLen && startSample + i < totalSamples; i++) {
          const env = Math.exp(-i / (0.02 * sampleRate));
          pcm[startSample + i] += 0.28 * env * (Math.random() * 2 - 1);
        }
      }
    }
  });

  const buffer = new ArrayBuffer(44 + pcm.length * 2);
  const view = new DataView(buffer);
  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + pcm.length * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, pcm.length * 2, true);
  for (let i = 0; i < pcm.length; i++) {
    const clamped = Math.max(-1, Math.min(1, pcm[i]));
    view.setInt16(44 + i * 2, clamped * 0x7fff, true);
  }

  const blob = new Blob([buffer], { type: 'audio/wav' });
  triggerDownload(blob, `${track.artist}-${track.title}-click.wav`);
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.replace(/[^\w\-.가-힣]/g, '_');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
