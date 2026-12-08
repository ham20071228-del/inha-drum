/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  BookOpen,
  Compass,
  FolderOpen,
  HelpCircle,
  Home,
  ListMusic,
  Music2,
  Pencil,
  Plus,
  Share2,
  SlidersHorizontal,
} from 'lucide-react';
import { INITIAL_DRUM_TRACKS, buildGeneratedTrack } from './data/drumTracks';
import {
  type Listing,
  type SupabaseErrorDetail,
  createListing,
  deleteListing,
  fetchListings,
  subscribeToListings,
} from './lib/supabase';
import {
  type DrumTrack,
  type KitPreset,
  type MeasureSteps,
  type ScreenId,
  type TrackGenre,
  type TranscriptionDensity,
} from './types/drum';
import { HomeScreen } from './components/screens/HomeScreen';
import { LibraryScreen } from './components/screens/LibraryScreen';
import { CreateSheetScreen } from './components/screens/CreateSheetScreen';
import { PlayerScreen } from './components/screens/PlayerScreen';
import { SequencerEditorScreen } from './components/screens/SequencerEditorScreen';
import { LegendSyncScreen } from './components/screens/LegendSyncScreen';
import { ExportShareScreen } from './components/screens/ExportShareScreen';
import { OnboardingScreen } from './components/screens/OnboardingScreen';
import { SetlistCloudScreen } from './components/screens/SetlistCloudScreen';

const TRACKS_STORAGE_KEY = 'inha_drum_tracks_v1';
const SYNC_STORAGE_KEY = 'inha_drum_sync_ms';

const SCREEN_TABS: { id: ScreenId; label: string }[] = [
  { id: 'home', label: '홈' },
  { id: 'library', label: '내 악보함' },
  { id: 'create', label: '악보 생성' },
  { id: 'player', label: '악보 플레이어' },
  { id: 'editor', label: '마디 수정' },
  { id: 'legend', label: '기보·싱크' },
  { id: 'export', label: '내보내기' },
  { id: 'setlist', label: '세트 리스트' },
  { id: 'onboarding', label: '가이드' },
];

function getInitialScreen(): ScreenId {
  if (typeof window === 'undefined') return 'home';
  const rawPath = window.location.hash.replace(/^#\/?/, '') || window.location.pathname.replace(/^\/+|\/+$/g, '');
  const matched = SCREEN_TABS.find((t) => t.id === rawPath);
  return matched ? matched.id : 'home';
}

export default function App() {
  const [tracks, setTracks] = useState<DrumTrack[]>(() => {
    try {
      const raw = localStorage.getItem(TRACKS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to initial tracks
    }
    return INITIAL_DRUM_TRACKS;
  });

  const [activeScreen, setActiveScreen] = useState<ScreenId>(getInitialScreen);
  const [activeTrackId, setActiveTrackId] = useState<string>(() => tracks[0]?.id ?? 'qwer-addiction');
  const [activeMeasureNumber, setActiveMeasureNumber] = useState<number>(13);
  const [pendingUrl, setPendingUrl] = useState<string>('https://youtu.be/BBdC1rl5sKY');

  const [audioSyncMs, setAudioSyncMs] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(SYNC_STORAGE_KEY);
      const val = raw ? Number(raw) : 140;
      return Number.isFinite(val) ? val : 140;
    } catch {
      return 140;
    }
  });

  const [cloudListings, setCloudListings] = useState<Listing[]>([]);
  const [cloudLoading, setCloudLoading] = useState(false);
  const [cloudError, setCloudError] = useState<SupabaseErrorDetail | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(TRACKS_STORAGE_KEY, JSON.stringify(tracks));
    } catch {
      // Ignore storage limits
    }
  }, [tracks]);

  useEffect(() => {
    try {
      localStorage.setItem(SYNC_STORAGE_KEY, String(audioSyncMs));
    } catch {
      // Ignore storage limits
    }
  }, [audioSyncMs]);

  const loadCloudListings = useCallback(async () => {
    setCloudLoading(true);
    const { data, error } = await fetchListings();
    if (error) {
      setCloudError(error);
    } else if (data) {
      setCloudError(null);
      setCloudListings(data);
    }
    setCloudLoading(false);
  }, []);

  useEffect(() => {
    void loadCloudListings();
    const unsub = subscribeToListings(() => {
      void loadCloudListings();
    });
    return unsub;
  }, [loadCloudListings]);

  const activeTrack = tracks.find((t) => t.id === activeTrackId) ?? tracks[0];

  const handleOpenPlayer = useCallback(
    (trackId: string, measureNumber?: number) => {
      const target = tracks.find((t) => t.id === trackId);
      setActiveTrackId(trackId);
      setActiveMeasureNumber(measureNumber ?? target?.lastMeasure ?? 1);
      setActiveScreen('player');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [tracks],
  );

  const handleQuickCreateFromUrl = useCallback((urlOrQuery: string) => {
    setPendingUrl(urlOrQuery);
    setActiveScreen('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleGenerateTrack = useCallback(
    (params: {
      artist: string;
      title: string;
      bpm: number;
      durationSec: number;
      genre: TrackGenre;
      youtubeUrl: string;
      kitPreset: KitPreset;
      density: TranscriptionDensity;
    }) => {
      const created = buildGeneratedTrack(params);
      setTracks((prev) => [created, ...prev]);
      setActiveTrackId(created.id);
      setActiveMeasureNumber(1);
      setActiveScreen('player');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [],
  );

  const handleUpdateProgress = useCallback(
    (trackId: string, measureNumber: number, speed: number) => {
      setTracks((prev) =>
        prev.map((t) => {
          if (t.id !== trackId) return t;
          const achievedBpm = Math.round(t.bpm * speed);
          return {
            ...t,
            lastMeasure: measureNumber,
            lastSpeed: speed,
            bestBpm: Math.max(t.bestBpm, achievedBpm),
            updatedAt: new Date().toISOString(),
          };
        }),
      );
    },
    [],
  );

  const handleSaveMeasure = useCallback(
    (trackId: string, measureNumber: number, steps: MeasureSteps) => {
      setTracks((prev) =>
        prev.map((t) => {
          if (t.id !== trackId) return t;
          return {
            ...t,
            measures: t.measures.map((m) =>
              m.number === measureNumber ? { ...m, steps } : m,
            ),
            updatedAt: new Date().toISOString(),
          };
        }),
      );
      setActiveMeasureNumber(measureNumber);
      setActiveScreen('player');
    },
    [],
  );

  const handleToggleSetlist = useCallback((trackId: string) => {
    setTracks((prev) =>
      prev.map((t) => (t.id === trackId ? { ...t, inSetlist: !t.inSetlist } : t)),
    );
  }, []);

  const handleMoveSetlistTrack = useCallback((trackId: string, direction: -1 | 1) => {
    setTracks((prev) => {
      const idx = prev.findIndex((t) => t.id === trackId);
      if (idx < 0) return prev;
      const targetIdx = idx + direction;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(idx, 1);
      next.splice(targetIdx, 0, moved);
      return next;
    });
  }, []);

  const handleSyncTrackToCloud = useCallback(
    async (track: DrumTrack) => {
      const { error } = await createListing({
        title: `${track.artist} — ${track.title}`,
        price_krw: track.bpm,
        category: track.genre,
        seller_name: 'Inha Drum',
        campus_zone: track.kitPreset,
        urgency_badge: track.density,
        image_url: track.youtubeUrl,
      });
      if (error) {
        setCloudError(error);
      } else {
        setCloudError(null);
        await loadCloudListings();
      }
    },
    [loadCloudListings],
  );

  const handleDeleteCloudListing = useCallback(
    async (id: string) => {
      const { error } = await deleteListing(id);
      if (error) {
        setCloudError(error);
      } else {
        setCloudError(null);
        setCloudListings((prev) => prev.filter((item) => item.id !== id));
      }
    },
    [],
  );

  const handleFinishOnboarding = useCallback(
    (prefs: { density: TranscriptionDensity; kitPreset: KitPreset }) => {
      setTracks((prev) =>
        prev.map((t) =>
          t.id === activeTrackId
            ? { ...t, density: prefs.density, kitPreset: prefs.kitPreset }
            : t,
        ),
      );
      setActiveScreen('home');
    },
    [activeTrackId],
  );

  const navIconForScreen = (id: ScreenId) => {
    switch (id) {
      case 'home':
        return Home;
      case 'library':
        return FolderOpen;
      case 'create':
        return Plus;
      case 'player':
        return Music2;
      case 'editor':
        return Pencil;
      case 'legend':
        return HelpCircle;
      case 'export':
        return Share2;
      case 'setlist':
        return ListMusic;
      case 'onboarding':
        return Compass;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0E14] text-[#F1F5F9] pb-20 md:pb-0">
      <header className="bg-[#0B0E14]/95 border-b border-[#1E2430] no-print">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveScreen('home')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="w-8 h-8 rounded-xl bg-[#F59E0B] text-[#0B0E14] flex items-center justify-center">
              <Activity className="w-4 h-4 stroke-[2.5]" />
            </span>
            <span className="text-lg font-bold tracking-tight text-white">인하 드럼</span>
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
            {[
              { id: 'home' as ScreenId, label: '홈' },
              { id: 'library' as ScreenId, label: '내 악보함' },
              { id: 'player' as ScreenId, label: '악보 플레이어' },
              { id: 'legend' as ScreenId, label: '기보·싱크' },
              { id: 'setlist' as ScreenId, label: '세트 리스트' },
            ].map((nav) => {
              const active = activeScreen === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => setActiveScreen(nav.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-[#F59E0B] font-semibold border-b-2 border-[#F59E0B]'
                      : 'hover:text-white'
                  }`}
                >
                  {nav.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveScreen('create')}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 text-xs font-bold text-[#0B0E14] bg-[#F59E0B] rounded-xl hover:bg-[#FBBF24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              악보 생성
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 pt-4 no-print">
        <div
          aria-label="Inha Drum 9개 화면 전환"
          className="bg-[#151922] border border-[#232936] rounded-2xl p-1.5 flex items-center gap-1 overflow-x-auto"
        >
          {SCREEN_TABS.map((tab, index) => {
            const active = activeScreen === tab.id;
            const Icon = navIconForScreen(tab.id);
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveScreen(tab.id)}
                className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#F59E0B] text-[#0B0E14]'
                    : 'text-slate-400 hover:text-white hover:bg-[#1E2430]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>
                  {index + 1}. {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-6">
        {activeScreen === 'home' && (
          <HomeScreen
            tracks={tracks}
            activeTrackId={activeTrackId}
            onOpenPlayer={handleOpenPlayer}
            onQuickCreateFromUrl={handleQuickCreateFromUrl}
            onNavigate={setActiveScreen}
          />
        )}

        {activeScreen === 'library' && (
          <LibraryScreen
            tracks={tracks}
            onOpenPlayer={handleOpenPlayer}
            onOpenExport={(trackId) => {
              setActiveTrackId(trackId);
              setActiveScreen('export');
            }}
            onToggleSetlist={handleToggleSetlist}
          />
        )}

        {activeScreen === 'create' && (
          <CreateSheetScreen
            initialUrl={pendingUrl}
            onGenerateTrack={handleGenerateTrack}
            onClose={() => setActiveScreen('home')}
          />
        )}

        {activeScreen === 'player' && activeTrack && (
          <PlayerScreen
            track={activeTrack}
            activeMeasureNumber={activeMeasureNumber}
            audioSyncMs={audioSyncMs}
            onChangeMeasure={setActiveMeasureNumber}
            onUpdateProgress={handleUpdateProgress}
            onOpenEditor={(measureNumber) => {
              setActiveMeasureNumber(measureNumber);
              setActiveScreen('editor');
            }}
            onOpenLegend={() => setActiveScreen('legend')}
            onOpenExport={() => setActiveScreen('export')}
            onBack={() => setActiveScreen('library')}
          />
        )}

        {activeScreen === 'editor' && activeTrack && (
          <SequencerEditorScreen
            track={activeTrack}
            measureNumber={activeMeasureNumber}
            onSaveMeasure={handleSaveMeasure}
            onBack={() => setActiveScreen('player')}
          />
        )}

        {activeScreen === 'legend' && (
          <LegendSyncScreen
            syncMs={audioSyncMs}
            onChangeSyncMs={setAudioSyncMs}
            onBack={() => setActiveScreen('player')}
          />
        )}

        {activeScreen === 'export' && activeTrack && (
          <ExportShareScreen
            track={activeTrack}
            onClose={() => setActiveScreen('player')}
          />
        )}

        {activeScreen === 'onboarding' && activeTrack && (
          <OnboardingScreen
            sampleTrack={activeTrack}
            onFinish={handleFinishOnboarding}
          />
        )}

        {activeScreen === 'setlist' && (
          <SetlistCloudScreen
            tracks={tracks}
            cloudListings={cloudListings}
            cloudLoading={cloudLoading}
            cloudError={cloudError}
            onMoveSetlistTrack={handleMoveSetlistTrack}
            onToggleSetlist={handleToggleSetlist}
            onOpenPlayer={handleOpenPlayer}
            onSyncTrackToCloud={handleSyncTrackToCloud}
            onRefreshCloud={loadCloudListings}
            onDeleteCloudListing={handleDeleteCloudListing}
          />
        )}
      </main>

      <nav
        aria-label="모바일 하단 내비게이션"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0B0E14]/95 backdrop-blur-md border-t border-[#1E2430] h-16 px-4 grid grid-cols-3 items-center no-print"
      >
        <button
          type="button"
          onClick={() => setActiveScreen('home')}
          className={`flex flex-col items-center justify-center gap-1 cursor-pointer ${
            activeScreen === 'home' ? 'text-[#F59E0B]' : 'text-slate-400'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-semibold">홈</span>
        </button>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setActiveScreen('create')}
            className="min-h-[42px] px-4 py-2 rounded-full bg-[#F59E0B] text-[#0B0E14] text-xs font-bold inline-flex items-center gap-1.5 shadow-lg cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            악보 생성
          </button>
        </div>

        <button
          type="button"
          onClick={() => setActiveScreen('library')}
          className={`flex flex-col items-center justify-center gap-1 cursor-pointer ${
            activeScreen === 'library' ? 'text-[#F59E0B]' : 'text-slate-400'
          }`}
        >
          <BookOpen className="w-5 h-5" />
          <span className="text-[10px] font-semibold">내 악보함</span>
        </button>
      </nav>

      <footer className="hidden md:block border-t border-[#1E2430] bg-[#0B0E14] mt-8 no-print">
        <div className="max-w-[1280px] mx-auto px-6 py-5 flex items-center justify-between text-xs text-slate-500">
          <span>인하 드럼 (Inha Drum) · 유튜브 드럼 채보 · 16분음표 스텝 시퀀서</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveScreen('legend')}
              className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              기보 범례 · 싱크 보정
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen('onboarding')}
              className="hover:text-white cursor-pointer"
            >
              온보딩 가이드
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
