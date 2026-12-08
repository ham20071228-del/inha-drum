import {
  type DrumMeasure,
  type DrumTrack,
  type KitPreset,
  type MeasureSteps,
  type SectionName,
  type TrackGenre,
  type TranscriptionDensity,
} from '../types/drum';

function createEmptySteps(): MeasureSteps {
  return {
    crash: Array(16).fill(false),
    hihat: Array(16).fill(false),
    hiTom: Array(16).fill(false),
    snare: Array(16).fill(false),
    floorTom: Array(16).fill(false),
    kick: Array(16).fill(false),
  };
}

function stepsFromIndices(pattern: Partial<Record<keyof MeasureSteps, number[]>>): MeasureSteps {
  const steps = createEmptySteps();
  (Object.keys(pattern) as (keyof MeasureSteps)[]).forEach((part) => {
    for (const idx of pattern[part] ?? []) {
      if (idx >= 0 && idx < 16) steps[part][idx] = true;
    }
  });
  return steps;
}

export function cloneMeasureSteps(steps: MeasureSteps): MeasureSteps {
  return {
    crash: [...steps.crash],
    hihat: [...steps.hihat],
    hiTom: [...steps.hiTom],
    snare: [...steps.snare],
    floorTom: [...steps.floorTom],
    kick: [...steps.kick],
  };
}

function generateSongMeasures(
  genre: TrackGenre,
  density: TranscriptionDensity,
  totalMeasures = 24,
): DrumMeasure[] {
  const sections: SectionName[] = ['Intro', 'V1', 'Chorus', 'Bridge'];
  const measures: DrumMeasure[] = [];

  for (let i = 0; i < totalMeasures; i++) {
    const number = i + 1;
    const section = sections[Math.min(3, Math.floor(i / 6))];
    const isPhraseEnd = number % 4 === 0;
    const isChorus = section === 'Chorus';
    const isIntroCrash = number === 1 || number === 7 || number === 13 || number === 19;

    let steps: MeasureSteps;

    if (number === 13) {
      // Exact pattern matching m.13 in screenshots (Crash on 1, HH 8ths, Snare 2 & 4, Kick 1, & of 2, 3)
      steps = stepsFromIndices({
        crash: [0],
        hihat: [2, 4, 6, 8, 10, 12, 14],
        snare: [4, 12],
        kick: [0, 6, 8],
      });
    } else if (number === 14) {
      // Exact m.14 fill matching screenshot (HH 8ths then Tom cascade at beat 4)
      steps = stepsFromIndices({
        hihat: [0, 2, 4, 6, 8, 10],
        snare: [4],
        kick: [0],
        hiTom: [12, 13],
        floorTom: [14, 15],
      });
    } else if (number === 16) {
      steps = stepsFromIndices({
        hihat: [0, 2, 4, 6, 8, 10],
        snare: [4, 12, 14],
        kick: [0, 8],
      });
    } else if (number === 18) {
      steps = stepsFromIndices({
        hihat: [0, 2, 4, 6, 8, 10],
        snare: [4],
        kick: [0],
        hiTom: [11, 13],
        floorTom: [15],
      });
    } else if (genre === '재즈/펑크') {
      steps = stepsFromIndices({
        crash: isIntroCrash ? [0] : [],
        hihat: [0, 2, 4, 6, 8, 10, 12, 14],
        snare: density === '원곡 정밀' ? [4, 7, 9, 12, 15] : [4, 12],
        kick: [0, 3, 8, 10],
        hiTom: isPhraseEnd ? [13] : [],
        floorTom: isPhraseEnd ? [15] : [],
      });
    } else if (genre === 'K-POP') {
      steps = stepsFromIndices({
        crash: isIntroCrash ? [0] : [],
        hihat: [0, 2, 4, 6, 8, 10, 12, 14],
        snare: [4, 12],
        kick: [0, 3, 6, 10, 14],
        hiTom: isPhraseEnd ? [14] : [],
        floorTom: isPhraseEnd ? [15] : [],
      });
    } else if (genre === '입문 8비트') {
      steps = stepsFromIndices({
        crash: isIntroCrash ? [0] : [],
        hihat: [0, 2, 4, 6, 8, 10, 12, 14],
        snare: [4, 12],
        kick: [0, 8],
      });
    } else {
      // 밴드/록
      steps = stepsFromIndices({
        crash: isIntroCrash || (isChorus && number % 2 === 1) ? [0] : [],
        hihat: isIntroCrash ? [2, 4, 6, 8, 10, 12, 14] : [0, 2, 4, 6, 8, 10, 12, 14],
        snare: density === '원곡 정밀' && number % 2 === 0 ? [4, 11, 12] : [4, 12],
        kick: isChorus ? [0, 6, 8, 14] : [0, 6, 8],
        hiTom: isPhraseEnd ? [12, 13] : [],
        floorTom: isPhraseEnd ? [14, 15] : [],
      });
    }

    measures.push({ number, section, steps });
  }

  return measures;
}

export const INITIAL_DRUM_TRACKS: DrumTrack[] = [
  {
    id: 'qwer-addiction',
    artist: 'QWER',
    title: '고민중독',
    bpm: 128,
    bestBpm: 96,
    timeSignature: '4/4',
    durationSec: 222,
    genre: '밴드/록',
    subtitle: '후렴 8비트 드라이브 · 16비트 필인',
    offline: true,
    inSetlist: true,
    youtubeUrl: 'https://youtu.be/ImuWa3SJulY',
    kitPreset: '표준 5기통',
    density: '원곡 정밀',
    lastMeasure: 13,
    lastSpeed: 0.75,
    measures: generateSongMeasures('밴드/록', '원곡 정밀', 24),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'day6-time-of-our-life',
    artist: 'DAY6',
    title: '한 페이지가 될 수 있게',
    bpm: 175,
    bestBpm: 158,
    timeSignature: '4/4',
    durationSec: 205,
    genre: '밴드/록',
    subtitle: '16비트 필인 집중',
    offline: true,
    inSetlist: true,
    youtubeUrl: 'https://youtu.be/vnS_jn2uibs',
    kitPreset: '표준 5기통',
    density: '원곡 정밀',
    lastMeasure: 9,
    lastSpeed: 0.9,
    measures: generateSongMeasures('밴드/록', '원곡 정밀', 24),
    updatedAt: new Date(Date.now() - 3600 * 1000).toISOString(),
  },
  {
    id: 'younha-event-horizon',
    artist: '윤하',
    title: '사건의 지평선 (Live)',
    bpm: 142,
    bestBpm: 100,
    timeSignature: '4/4',
    durationSec: 298,
    genre: '밴드/록',
    subtitle: '라이브 크래시 빌드업',
    offline: true,
    inSetlist: false,
    youtubeUrl: 'https://youtu.be/BBdC1rl5sKY',
    kitPreset: '표준 5기통',
    density: '원곡 정밀',
    lastMeasure: 13,
    lastSpeed: 0.75,
    measures: generateSongMeasures('밴드/록', '원곡 정밀', 24),
    updatedAt: new Date(Date.now() - 7200 * 1000).toISOString(),
  },
  {
    id: 'jannabi-for-lovers',
    artist: '잔나비',
    title: '주저하는 연인들을 위해',
    bpm: 76,
    bestBpm: 76,
    timeSignature: '6/8',
    durationSec: 265,
    genre: '입문 8비트',
    subtitle: '기초 스네어 리듬',
    offline: true,
    inSetlist: false,
    youtubeUrl: 'https://youtu.be/5g4b4P_l1gA',
    kitPreset: '표준 5기통',
    density: '연습용 간소화',
    lastMeasure: 1,
    lastSpeed: 1,
    measures: generateSongMeasures('입문 8비트', '연습용 간소화', 20),
    updatedAt: new Date(Date.now() - 10800 * 1000).toISOString(),
  },
  {
    id: 'newjeans-hype-boy',
    artist: 'NewJeans',
    title: 'Hype Boy',
    bpm: 100,
    bestBpm: 85,
    timeSignature: '4/4',
    durationSec: 179,
    genre: 'K-POP',
    subtitle: '그루브 킥 패턴',
    offline: false,
    inSetlist: false,
    youtubeUrl: 'https://youtu.be/11cta61wi0g',
    kitPreset: '전자드럼',
    density: '원곡 정밀',
    lastMeasure: 5,
    lastSpeed: 0.85,
    measures: generateSongMeasures('K-POP', '원곡 정밀', 20),
    updatedAt: new Date(Date.now() - 14400 * 1000).toISOString(),
  },
  {
    id: 'stevie-superstition',
    artist: 'Stevie Wonder',
    title: 'Superstition',
    bpm: 101,
    bestBpm: 75,
    timeSignature: '4/4',
    durationSec: 245,
    genre: '재즈/펑크',
    subtitle: '고스트노트 펑크',
    offline: false,
    inSetlist: false,
    youtubeUrl: 'https://youtu.be/0CFuCYNx-1g',
    kitPreset: '확장 킷',
    density: '원곡 정밀',
    lastMeasure: 1,
    lastSpeed: 0.75,
    measures: generateSongMeasures('재즈/펑크', '원곡 정밀', 20),
    updatedAt: new Date(Date.now() - 18000 * 1000).toISOString(),
  },
];

export const YOUTUBE_SEARCH_CATALOG = [
  {
    artist: '윤하 (YOUNHA)',
    title: '사건의 지평선 (Live Band Ver.)',
    bpm: 142,
    durationSec: 298,
    genre: '밴드/록' as TrackGenre,
    youtubeUrl: 'https://youtu.be/BBdC1rl5sKY',
  },
  {
    artist: '실리카겔',
    title: 'NO PAIN',
    bpm: 136,
    durationSec: 244,
    genre: '밴드/록' as TrackGenre,
    youtubeUrl: 'https://youtu.be/JaIMWMfn2L8',
  },
  {
    artist: 'Official髭男dism',
    title: 'Pretender',
    bpm: 92,
    durationSec: 326,
    genre: '입문 8비트' as TrackGenre,
    youtubeUrl: 'https://youtu.be/TQ8WlA2GXbk',
  },
  {
    artist: 'aespa',
    title: 'Supernova',
    bpm: 120,
    durationSec: 198,
    genre: 'K-POP' as TrackGenre,
    youtubeUrl: 'https://youtu.be/phuiiNCxRMg',
  },
];

export function buildGeneratedTrack(params: {
  artist: string;
  title: string;
  bpm: number;
  durationSec: number;
  genre: TrackGenre;
  youtubeUrl: string;
  kitPreset: KitPreset;
  density: TranscriptionDensity;
}): DrumTrack {
  return {
    id: `track-${Date.now()}`,
    artist: params.artist.trim() || 'Inha Drum',
    title: params.title.trim() || '새 채보 트랙',
    bpm: Math.max(50, Math.min(240, Math.round(params.bpm || 120))),
    bestBpm: Math.round((params.bpm || 120) * 0.75),
    timeSignature: '4/4',
    durationSec: params.durationSec || 220,
    genre: params.genre,
    subtitle: `${params.kitPreset} · ${params.density}`,
    offline: true,
    inSetlist: false,
    youtubeUrl: params.youtubeUrl,
    kitPreset: params.kitPreset,
    density: params.density,
    lastMeasure: 1,
    lastSpeed: 0.75,
    measures: generateSongMeasures(params.genre, params.density, 24),
    updatedAt: new Date().toISOString(),
  };
}
