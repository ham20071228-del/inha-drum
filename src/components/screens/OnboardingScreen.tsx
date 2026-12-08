import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { type DrumTrack, type KitPreset, type TranscriptionDensity } from '../../types/drum';
import { DrumStaffMeasure } from '../DrumStaffMeasure';

interface OnboardingScreenProps {
  sampleTrack: DrumTrack;
  onFinish: (prefs: { density: TranscriptionDensity; kitPreset: KitPreset }) => void;
}

export function OnboardingScreen({ sampleTrack, onFinish }: OnboardingScreenProps) {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [density, setDensity] = useState<TranscriptionDensity>('원곡 정밀');
  const [kitPreset, setKitPreset] = useState<KitPreset>('표준 5기통');

  return (
    <div className="max-w-xl mx-auto min-h-[580px] flex flex-col justify-between py-4 space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setStep(idx as 0 | 1 | 2)}
              aria-label={`온보딩 ${idx + 1}단계`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                step === idx ? 'w-8 bg-[#F59E0B]' : 'w-2 bg-[#232936]'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => onFinish({ density, kitPreset })}
          className="text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
        >
          건너뛰기
        </button>
      </div>

      {step === 0 && (
        <div className="space-y-8">
          <div className="bg-[#151922] border border-[#232936] rounded-3xl p-6 space-y-5">
            <div className="flex items-center justify-center gap-3 text-xs font-mono">
              <span className="px-3 py-1.5 rounded-lg bg-[#1E2430] text-slate-300 border border-[#2E3646]">
                YouTube Audio
              </span>
              <ArrowRight className="w-4 h-4 text-[#F59E0B]" />
              <span className="px-3 py-1.5 rounded-lg bg-[#291E0B] text-[#FBBF24] border border-[#F59E0B]/40">
                2마디/줄 드럼 악보
              </span>
            </div>

            <div className="bg-[#10131B] border border-[#232936] rounded-2xl p-4 space-y-4">
              <div className="flex items-center justify-around h-10 px-4">
                {[18, 30, 14, 34, 20, 28, 16].map((h, i) => (
                  <div
                    key={i}
                    style={{ height: `${h}px` }}
                    className="w-1.5 rounded-full bg-[#F59E0B]"
                  />
                ))}
              </div>
              <DrumStaffMeasure measures={sampleTrack.measures.slice(12, 13)} compact />
            </div>
          </div>

          <div className="text-center space-y-3 px-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-white leading-snug text-balance">
              유튜브 링크만 붙여넣으면 25초 만에 드럼 악보 완성
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed max-w-md mx-auto">
              유료 악보가 없어도 좋아하는 곡을 바로 카피하고, 어려운 필인 구간만 느리게 반복
              연습하세요.
            </p>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-bold text-white">기보 스타일 선택</h1>
            <p className="text-sm text-slate-400">
              연습 수준에 맞는 채보 밀도를 고르면 인하 드럼 플레이어가 자동으로 맞춰줍니다.
            </p>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => setDensity('원곡 정밀')}
              className={`w-full p-5 rounded-2xl border text-left transition-colors cursor-pointer ${
                density === '원곡 정밀'
                  ? 'bg-[#291E0B] border-[#F59E0B]'
                  : 'bg-[#151922] border-[#232936] hover:border-slate-500'
              }`}
            >
              <p className="text-base font-bold text-white">원곡 정밀 채보</p>
              <p className="text-xs text-slate-400 mt-1">
                고스트노트, 더블 킥, 오픈 하이햇 디테일까지 그대로 표기합니다.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setDensity('연습용 간소화')}
              className={`w-full p-5 rounded-2xl border text-left transition-colors cursor-pointer ${
                density === '연습용 간소화'
                  ? 'bg-[#291E0B] border-[#F59E0B]'
                  : 'bg-[#151922] border-[#232936] hover:border-slate-500'
              }`}
            >
              <p className="text-base font-bold text-white">연습용 간소화 (입문 컬러 기보)</p>
              <p className="text-xs text-slate-400 mt-1">
                핵심 킥·스네어 그루브 중심으로 정리해 초보자도 바로 따라 칠 수 있습니다.
              </p>
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-bold text-white">주로 사용하는 드럼 킷 선택</h1>
            <p className="text-sm text-slate-400">
              합주실 어쿠스틱 5기통부터 개인 연습용 전자드럼까지 선택할 수 있습니다.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {(['표준 5기통', '확장 킷', '전자드럼'] as KitPreset[]).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setKitPreset(preset)}
                className={`p-5 rounded-2xl border text-left transition-colors cursor-pointer ${
                  kitPreset === preset
                    ? 'bg-[#291E0B] border-[#F59E0B]'
                    : 'bg-[#151922] border-[#232936] hover:border-slate-500'
                }`}
              >
                <p className="text-base font-bold text-white">{preset}</p>
                <p className="text-xs text-slate-400 mt-1">
                  {preset === '표준 5기통'
                    ? '스네어 + 하이/미드/플로어 탐 + 킥 표준 합주실 구성'
                    : preset === '확장 킷'
                      ? '멀티 심벌 및 더블 베이스 페달 확장 표기'
                      : 'MIDI 패드 매핑 및 전자드럼 모듈 연동'}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          if (step < 2) {
            setStep((prev) => (prev + 1) as 0 | 1 | 2);
          } else {
            onFinish({ density, kitPreset });
          }
        }}
        className="w-full min-h-[52px] px-6 py-3.5 bg-[#F59E0B] text-[#0B0E14] text-base font-bold rounded-2xl hover:bg-[#FBBF24] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
      >
        {step === 0
          ? '다음: 기보 스타일 선택'
          : step === 1
            ? '다음: 드럼 킷 프리셋'
            : '인하 드럼 시작하기'}
        <ArrowRight className="w-5 h-5" />
      </button>
    </div>
  );
}
