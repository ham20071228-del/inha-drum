import { ArrowDown, ArrowUp, Cloud, Play, RefreshCw, Trash2, UploadCloud } from 'lucide-react';
import { type Listing, type SupabaseErrorDetail } from '../../lib/supabase';
import { type DrumTrack } from '../../types/drum';

interface SetlistCloudScreenProps {
  tracks: DrumTrack[];
  cloudListings: Listing[];
  cloudLoading: boolean;
  cloudError: SupabaseErrorDetail | null;
  onMoveSetlistTrack: (trackId: string, direction: -1 | 1) => void;
  onToggleSetlist: (trackId: string) => void;
  onOpenPlayer: (trackId: string, measureNumber?: number) => void;
  onSyncTrackToCloud: (track: DrumTrack) => Promise<void>;
  onRefreshCloud: () => Promise<void>;
  onDeleteCloudListing: (id: string) => Promise<void>;
}

export function SetlistCloudScreen({
  tracks,
  cloudListings,
  cloudLoading,
  cloudError,
  onMoveSetlistTrack,
  onToggleSetlist,
  onOpenPlayer,
  onSyncTrackToCloud,
  onRefreshCloud,
  onDeleteCloudListing,
}: SetlistCloudScreenProps) {
  const setlistTracks = tracks.filter((t) => t.inSetlist);
  const totalMinutes = Math.round(
    setlistTracks.reduce((sum, t) => sum + t.durationSec, 0) / 60,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">합주 세트 리스트 · 클라우드 동기화</h1>
          <p className="text-xs text-slate-400 mt-1 tabular-nums">
            세트 리스트 {setlistTracks.length}곡 · 예상 합주 시간 약 {totalMinutes}분
          </p>
        </div>

        <button
          type="button"
          onClick={() => void onRefreshCloud()}
          disabled={cloudLoading}
          className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-[#151922] border border-[#232936] text-xs font-semibold text-white hover:border-[#F59E0B] disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${cloudLoading ? 'animate-spin' : ''}`} />
          클라우드 새로고침
        </button>
      </div>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-white">합주 순서 관리</h2>

        {setlistTracks.length === 0 ? (
          <div className="bg-[#151922] border border-[#232936] rounded-2xl p-8 text-center text-sm text-slate-400">
            내 악보함에서 세트 리스트 아이콘을 눌러 합주할 곡을 추가하세요.
          </div>
        ) : (
          <div className="space-y-3">
            {setlistTracks.map((track, idx) => (
              <div
                key={track.id}
                className="bg-[#151922] border border-[#232936] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-[#291E0B] text-[#F59E0B] font-mono text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm sm:text-base font-bold text-white truncate">
                      {track.artist} — {track.title}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                      {track.bpm} BPM · {track.kitPreset} · {track.density}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onMoveSetlistTrack(track.id, -1)}
                    aria-label="위로 이동"
                    className="w-9 h-9 rounded-lg bg-[#1E2430] border border-[#2E3646] flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMoveSetlistTrack(track.id, 1)}
                    aria-label="아래로 이동"
                    className="w-9 h-9 rounded-lg bg-[#1E2430] border border-[#2E3646] flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void onSyncTrackToCloud(track)}
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg bg-[#1E2430] border border-[#2E3646] text-xs font-semibold text-[#38BDF8] hover:border-[#38BDF8] cursor-pointer"
                  >
                    <UploadCloud className="w-3.5 h-3.5" />
                    클라우드 저장
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenPlayer(track.id, track.lastMeasure)}
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-lg bg-[#F59E0B] text-[#0B0E14] text-xs font-bold hover:bg-[#FBBF24] cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-[#0B0E14]" />
                    합주 열기
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleSetlist(track.id)}
                    className="min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs text-slate-400 hover:text-red-400 cursor-pointer"
                  >
                    제외
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="bg-[#151922] border border-[#232936] rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cloud className="w-4 h-4 text-[#38BDF8]" />
            <h2 className="text-sm sm:text-base font-bold text-white">
              Supabase 클라우드 연동 악보 ({cloudListings.length}건)
            </h2>
          </div>
          <span className="text-xs text-slate-400">실시간 동기화</span>
        </div>

        {cloudError && (
          <div className="p-3.5 rounded-xl bg-red-950/50 border border-red-700/60 text-xs text-red-200 space-y-1">
            <p className="font-bold">
              Supabase 오류 ({cloudError.operation}): {cloudError.message}
            </p>
            {cloudError.details && <p>{cloudError.details}</p>}
          </div>
        )}

        {cloudListings.length === 0 ? (
          <p className="text-xs text-slate-400">
            클라우드에 저장된 악보가 없습니다. 위 합주 곡에서 &apos;클라우드 저장&apos;을 눌러 동기화하세요.
          </p>
        ) : (
          <div className="divide-y divide-[#232936]">
            {cloudListings.map((row) => (
              <div
                key={row.id}
                className="py-3 flex flex-wrap items-center justify-between gap-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-white truncate">{row.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
                    {row.category} · {row.campus_zone} · {row.seller_name} ·{' '}
                    {Number(row.price_krw).toLocaleString('ko-KR')}원
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void onDeleteCloudListing(row.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1E2430] text-xs text-red-400 hover:bg-red-950/50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  삭제
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
