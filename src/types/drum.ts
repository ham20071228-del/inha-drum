export type ScreenId =
  | 'home'
  | 'library'
  | 'create'
  | 'player'
  | 'editor'
  | 'legend'
  | 'export'
  | 'onboarding'
  | 'setlist';

export type DrumPartId =
  | 'crash'
  | 'hihat'
  | 'hiTom'
  | 'snare'
  | 'floorTom'
  | 'kick';

export type TrackGenre = '입문 8비트' | 'K-POP' | '밴드/록' | '재즈/펑크';
export type SectionName = 'Intro' | 'V1' | 'Chorus' | 'Bridge';
export type KitPreset = '표준 5기통' | '확장 킷' | '전자드럼';
export type TranscriptionDensity = '원곡 정밀' | '연습용 간소화';

export interface MeasureSteps {
  crash: boolean[];
  hihat: boolean[];
  hiTom: boolean[];
  snare: boolean[];
  floorTom: boolean[];
  kick: boolean[];
}

export interface DrumMeasure {
  number: number;
  section: SectionName;
  steps: MeasureSteps;
}

export interface DrumTrack {
  id: string;
  artist: string;
  title: string;
  bpm: number;
  bestBpm: number;
  timeSignature: string;
  durationSec: number;
  genre: TrackGenre;
  subtitle: string;
  offline: boolean;
  inSetlist: boolean;
  youtubeUrl: string;
  kitPreset: KitPreset;
  density: TranscriptionDensity;
  lastMeasure: number;
  lastSpeed: number;
  measures: DrumMeasure[];
  updatedAt: string;
}

export interface DrumPartMeta {
  id: DrumPartId;
  label: string;
  koLabel: string;
  color: string;
  textClass: string;
  bgClass: string;
  staffDesc: string;
  staffY: number;
  symbol: 'x' | 'circle' | 'openX';
  midiNote: number;
}

export const DRUM_PARTS: DrumPartMeta[] = [
  {
    id: 'crash',
    label: 'Crash/Ride',
    koLabel: '크래시/라이드',
    color: '#38BDF8',
    textClass: 'text-[#38BDF8]',
    bgClass: 'bg-[#38BDF8]',
    staffDesc: '오선보 최상단',
    staffY: 16,
    symbol: 'x',
    midiNote: 49,
  },
  {
    id: 'hihat',
    label: 'Hi-Hat',
    koLabel: '하이햇 (HH)',
    color: '#38BDF8',
    textClass: 'text-[#38BDF8]',
    bgClass: 'bg-[#38BDF8]',
    staffDesc: '× 닫힘 · ⊗ 열림',
    staffY: 24,
    symbol: 'openX',
    midiNote: 42,
  },
  {
    id: 'hiTom',
    label: 'Hi/Mid Tom',
    koLabel: '하이/미드 탐',
    color: '#FBBF24',
    textClass: 'text-[#FBBF24]',
    bgClass: 'bg-[#FBBF24]',
    staffDesc: '4번 칸 위/아래',
    staffY: 36,
    symbol: 'circle',
    midiNote: 48,
  },
  {
    id: 'snare',
    label: 'Snare',
    koLabel: '스네어 (Snare)',
    color: '#FB7185',
    textClass: 'text-[#FB7185]',
    bgClass: 'bg-[#FB7185]',
    staffDesc: '3번 칸 (가운데)',
    staffY: 48,
    symbol: 'circle',
    midiNote: 38,
  },
  {
    id: 'floorTom',
    label: 'Floor Tom',
    koLabel: '플로어 탐',
    color: '#FBBF24',
    textClass: 'text-[#FBBF24]',
    bgClass: 'bg-[#FBBF24]',
    staffDesc: '2번 칸',
    staffY: 60,
    symbol: 'circle',
    midiNote: 43,
  },
  {
    id: 'kick',
    label: 'Kick',
    koLabel: '베이스 킥',
    color: '#34D399',
    textClass: 'text-[#34D399]',
    bgClass: 'bg-[#34D399]',
    staffDesc: '1번 칸 (맨 아래)',
    staffY: 72,
    symbol: 'circle',
    midiNote: 36,
  },
];

export const STEP_LABELS = [
  '1', 'e', '&', 'a',
  '2', 'e', '&', 'a',
  '3', 'e', '&', 'a',
  '4', 'e', '&', 'a',
];
