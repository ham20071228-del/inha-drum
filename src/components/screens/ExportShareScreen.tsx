import { useState } from 'react';
import { Check, Code2, Download, FileText, Music, X } from 'lucide-react';
import {
  downloadMidiFile,
  downloadMusicXmlFile,
  downloadPracticeClickWav,
} from '../../lib/drumAudio';
import { type DrumTrack } from '../../types/drum';
import { DrumStaffMeasure } from '../DrumStaffMeasure';

interface ExportShareScreenProps {
  track: DrumTrack;
  onClose: () => void;
}

export function ExportShareScreen({ track, onClose }: ExportShareScreenProps) {
  const [measuresPerLine, setMeasuresPerLine] = useState<2 | 4>(4);
  const [includeLegend, setIncludeLegend] = useState(true);
  const [exportFeedback, setExportFeedback] = useState<string | null>(null);

  const notify = (msg: string) => {
    setExportFeedback(msg);
    window.setTimeout(() => {
      setExportFeedback((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between no-print">
        <button
          type="button"
          onClick={onClose}
          aria-label="내보내기 닫기"
          className="w-10 h-10 rounded-xl bg-[#151922] border border-[#232936] flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-white">악보 내보내기 &amp; 공유</h1>
        <div className="w-10" />
      </div>

      <div className="bg-[#151922] border border-[#232936] rounded-2xl px-5 py-4 flex items-center justify-between gap-4 no-print">
        <span className="text-sm sm:text-base font-bold text-white truncate">
          {track.artist} — {track.title}
        </span>
        <span className="text-xs font-mono font-semibold text-[#F59E0B] tabular-nums shrink-0">
          {track.bpm} BPM · {track.measures.length}마디
        </span>
      </div>

      {exportFeedback && (
        <div className="bg-[#10B981]/15 border border-[#10B981]/40 rounded-xl px-4 py-3 text-xs font-semibold text-[#34D399] no-print">
          {exportFeedback}
        </div>
      )}

      <section className="bg-[#151922] border border-[#232936] rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 no-print">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#F59E0B]" />
            <h2 className="text-sm sm:text-base font-bold text-white">PDF 인쇄용 악보</h2>
          </div>
          <span className="text-[11px] font-medium text-slate-400 bg-[#1E2430] border border-[#2E3646] px-2.5 py-1 rounded-lg">
            고대비 백지/흑백
          </span>
        </div>

        <div className="bg-white text-slate-900 rounded-xl p-4 sm:p-5 space-y-3 border border-slate-200">
          <div className="flex items-baseline justify-between border-b border-slate-200 pb-2">
            <span className="font-bold text-sm sm:text-base">
              {track.artist} - {track.title}
            </span>
            <span className="font-mono text-xs text-slate-600 tabular-nums">
              {track.bpm} BPM | {track.timeSignature}
            </span>
          </div>

          {includeLegend && (
            <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-600 pb-1">
              <span>× 심벌/하이햇</span>
              <span>● 스네어 (3칸)</span>
              <span>● 탐 (2/4칸)</span>
              <span>● 베이스 킥 (1칸)</span>
            </div>
          )}

          <div
            className={`grid gap-2.5 ${
              measuresPerLine === 4 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
            }`}
          >
            <DrumStaffMeasure measures={track.measures.slice(0, 2)} paperMode compact />
            {measuresPerLine === 4 && (
              <DrumStaffMeasure measures={track.measures.slice(2, 4)} paperMode compact />
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 pt-1 no-print">
          <span className="text-xs text-slate-300">줄당 마디 수 (아이패드·보면대용)</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMeasuresPerLine(2)}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                measuresPerLine === 2
                  ? 'bg-[#F59E0B] text-[#0B0E14]'
                  : 'bg-[#1E2430] text-slate-300'
              }`}
            >
              2마디
            </button>
            <button
              type="button"
              onClick={() => setMeasuresPerLine(4)}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                measuresPerLine === 4
                  ? 'bg-[#F59E0B] text-[#0B0E14]'
                  : 'bg-[#1E2430] text-slate-300'
              }`}
            >
              4마디
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 no-print">
          <span className="text-xs text-slate-300">상단 드럼 기보 범례 포함</span>
          <button
            type="button"
            role="checkbox"
            aria-checked={includeLegend}
            onClick={() => setIncludeLegend((prev) => !prev)}
            className={`w-7 h-7 rounded-lg flex items-center justify-center border transition-colors cursor-pointer ${
              includeLegend
                ? 'bg-[#F59E0B] border-[#F59E0B] text-[#0B0E14]'
                : 'bg-[#1E2430] border-[#2E3646] text-transparent'
            }`}
          >
            <Check className="w-4 h-4 stroke-[3]" />
          </button>
        </div>
      </section>

      <section className="bg-[#151922] border border-[#232936] rounded-2xl p-5 space-y-3 no-print">
        <h2 className="text-sm sm:text-base font-bold text-white">DAW · 악보 편집기 연동</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              downloadMidiFile(track);
              notify('MIDI (.mid) 드럼 트랙 파일이 다운로드되었습니다.');
            }}
            className="min-h-[48px] px-4 py-3 bg-[#1E2430] border border-[#2E3646] rounded-xl text-sm font-semibold text-white hover:border-[#38BDF8] inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Music className="w-4 h-4 text-[#38BDF8]" />
            MIDI (.mid)
          </button>
          <button
            type="button"
            onClick={() => {
              downloadMusicXmlFile(track);
              notify('MusicXML (.musicxml) 악보 파일이 다운로드되었습니다.');
            }}
            className="min-h-[48px] px-4 py-3 bg-[#1E2430] border border-[#2E3646] rounded-xl text-sm font-semibold text-white hover:border-[#F59E0B] inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Code2 className="w-4 h-4 text-[#F59E0B]" />
            MusicXML
          </button>
        </div>
      </section>

      <section className="bg-[#151922] border border-[#232936] rounded-2xl p-5 flex items-center justify-between gap-4 no-print">
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-white">연습용 오디오 추출 (WAV)</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            드럼 가이드 + 메트로놈 클릭이 포함된 연습용 오디오를 생성합니다.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            downloadPracticeClickWav(track);
            notify('연습용 드럼+클릭 WAV 파일이 추출되었습니다.');
          }}
          className="min-h-[40px] px-4 py-2 bg-[#1E2430] border border-[#2E3646] rounded-xl text-xs font-bold text-[#34D399] hover:border-[#34D399] shrink-0 cursor-pointer"
        >
          추출
        </button>
      </section>

      <button
        type="button"
        onClick={() => {
          window.print();
          notify('PDF 인쇄 대화상자를 열었습니다.');
        }}
        className="w-full min-h-[52px] px-6 py-3.5 bg-[#F59E0B] text-[#0B0E14] text-base font-bold rounded-2xl hover:bg-[#FBBF24] transition-colors inline-flex items-center justify-center gap-2 no-print cursor-pointer"
      >
        <Download className="w-5 h-5" />
        PDF 인쇄용 악보 저장하기
      </button>
    </div>
  );
}
