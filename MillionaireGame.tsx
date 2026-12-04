import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  Languages,
  MessageSquareText,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import {
  playCorrectSound,
  playFinishFanfare,
  playLifelineSound,
  playTranslateClick,
  playWrongSound,
  speakSpanish,
} from './soundFx';
import { OptionKey, TopicData } from './types';

interface MillionaireGameProps {
  topic: TopicData;
  onBackToHub: () => void;
  onSwitchToPractice: () => void;
}

const PRIZE_LADDER_20 = [
  500, 1000, 2000, 3000, 5000,
  7500, 10000, 15000, 25000, 40000,
  60000, 85000, 120000, 160000, 220000,
  300000, 420000, 580000, 750000, 1000000,
];

const PRIZE_LADDER_15 = [
  500, 1000, 2000, 3000, 5000,
  10000, 20000, 40000, 75000, 125000,
  200000, 300000, 500000, 750000, 1000000,
];

function formatEuro(amount: number): string {
  return `€${amount.toLocaleString('en-US')}`;
}

interface AnswerRecord {
  questionId: number;
  selected: OptionKey;
  correct: OptionKey;
  isCorrect: boolean;
  earned: number;
}

export default function MillionaireGame({
  topic,
  onBackToHub,
  onSwitchToPractice,
}: MillionaireGameProps) {
  const totalQuestions = topic.questions.length;
  const prizeLadder = useMemo(
    () => (totalQuestions === 15 ? PRIZE_LADDER_15 : PRIZE_LADDER_20.slice(0, totalQuestions)),
    [totalQuestions]
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<OptionKey | null>(null);
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [phase, setPhase] = useState<'playing' | 'summary'>('playing');

  // Translation reveal states for active question
  const [showQuestionHy, setShowQuestionHy] = useState(false);
  const [revealedOptionsHy, setRevealedOptionsHy] = useState<Record<OptionKey, boolean>>({
    A: false,
    B: false,
    C: false,
    D: false,
  });

  // Summary review translation reveal map
  const [summaryRevealed, setSummaryRevealed] = useState<Record<string, boolean>>({});

  // Lifelines
  const maxFiftyUses = totalQuestions >= 20 ? 2 : 1;
  const [fiftyUsesLeft, setFiftyUsesLeft] = useState(maxFiftyUses);
  const [eliminatedOptions, setEliminatedOptions] = useState<OptionKey[]>([]);
  const [audienceUsed, setAudienceUsed] = useState(false);
  const [audiencePoll, setAudiencePoll] = useState<Record<OptionKey, number> | null>(null);

  // Audio toggle
  const [soundEnabled, setSoundEnabled] = useState(true);

  const currentQuestion = topic.questions[currentIndex];
  const isAnswered = selectedOption !== null;
  const isCurrentCorrect = selectedOption === currentQuestion.correct;

  // Calculate cumulative prize based on number of correct answers so wrong answers never reset progress
  const correctCount = useMemo(
    () => records.filter((r) => r.isCorrect).length,
    [records]
  );

  const currentBank = useMemo(() => {
    if (correctCount === 0) return 0;
    return prizeLadder[Math.min(correctCount - 1, prizeLadder.length - 1)];
  }, [correctCount, prizeLadder]);

  const allHyVisibleForCurrent =
    showQuestionHy &&
    currentQuestion.options.every((opt) => revealedOptionsHy[opt.key]);

  function toggleQuestionTranslation() {
    playTranslateClick(soundEnabled);
    setShowQuestionHy((prev) => !prev);
  }

  function toggleOptionTranslation(key: OptionKey) {
    playTranslateClick(soundEnabled);
    setRevealedOptionsHy((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function toggleAllCurrentTranslations() {
    playTranslateClick(soundEnabled);
    const nextState = !allHyVisibleForCurrent;
    setShowQuestionHy(nextState);
    setRevealedOptionsHy({
      A: nextState,
      B: nextState,
      C: nextState,
      D: nextState,
    });
  }

  function handleSelectAnswer(key: OptionKey) {
    if (isAnswered || eliminatedOptions.includes(key)) return;
    const isRight = key === currentQuestion.correct;
    const nextCorrectCount = isRight ? correctCount + 1 : correctCount;
    const prevBank = correctCount === 0 ? 0 : prizeLadder[Math.min(correctCount - 1, prizeLadder.length - 1)];
    const nextBank = nextCorrectCount === 0 ? 0 : prizeLadder[Math.min(nextCorrectCount - 1, prizeLadder.length - 1)];
    const earned = isRight ? nextBank - prevBank : 0;

    setSelectedOption(key);
    setRecords((prev) => [
      ...prev,
      {
        questionId: currentQuestion.id,
        selected: key,
        correct: currentQuestion.correct,
        isCorrect: isRight,
        earned,
      },
    ]);

    if (isRight) {
      playCorrectSound(soundEnabled);
    } else {
      playWrongSound(soundEnabled);
    }
  }

  function handleNextQuestion() {
    if (currentIndex + 1 >= totalQuestions) {
      playFinishFanfare(soundEnabled);
      setPhase('summary');
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    setSelectedOption(null);
    setShowQuestionHy(false);
    setRevealedOptionsHy({ A: false, B: false, C: false, D: false });
    setEliminatedOptions([]);
    setAudiencePoll(null);
  }

  function handleUseFiftyFifty() {
    if (fiftyUsesLeft <= 0 || isAnswered || eliminatedOptions.length > 0) return;
    playLifelineSound(soundEnabled);
    const wrongKeys = currentQuestion.options
      .map((o) => o.key)
      .filter((k) => k !== currentQuestion.correct);
    // Deterministic-feel shuffled elimination of 2 wrong keys
    const shuffled = [...wrongKeys].sort(() => Math.random() - 0.5);
    setEliminatedOptions(shuffled.slice(0, 2));
    setFiftyUsesLeft((prev) => prev - 1);
  }

  function handleUseAudiencePoll() {
    if (audienceUsed || isAnswered || audiencePoll) return;
    playLifelineSound(soundEnabled);
    const activeKeys = currentQuestion.options
      .map((o) => o.key)
      .filter((k) => !eliminatedOptions.includes(k));

    const poll: Record<OptionKey, number> = { A: 0, B: 0, C: 0, D: 0 };
    const correctShare = activeKeys.length === 2 ? 74 : 62;
    poll[currentQuestion.correct] = correctShare;

    const remainingKeys = activeKeys.filter((k) => k !== currentQuestion.correct);
    let remaining = 100 - correctShare;
    remainingKeys.forEach((key, idx) => {
      if (idx === remainingKeys.length - 1) {
        poll[key] = remaining;
      } else {
        const share = Math.max(4, Math.floor(remaining / (remainingKeys.length - idx) + (idx === 0 ? 4 : -2)));
        poll[key] = share;
        remaining -= share;
      }
    });

    setAudiencePoll(poll);
    setAudienceUsed(true);
  }

  function handleRestart() {
    setCurrentIndex(0);
    setSelectedOption(null);
    setRecords([]);
    setPhase('playing');
    setShowQuestionHy(false);
    setRevealedOptionsHy({ A: false, B: false, C: false, D: false });
    setSummaryRevealed({});
    setFiftyUsesLeft(maxFiftyUses);
    setEliminatedOptions([]);
    setAudienceUsed(false);
    setAudiencePoll(null);
  }

  function toggleSummaryKey(key: string) {
    playTranslateClick(soundEnabled);
    setSummaryRevealed((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  if (phase === 'summary') {
    const accuracy = Math.round((correctCount / totalQuestions) * 100);
    const wrongCount = totalQuestions - correctCount;

    return (
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#0D1A36] p-6 sm:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-medium text-[#D4AF37]">
                {topic.titleEs} · {topic.titleHy} · {topic.level}
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Խաղն ավարտվեց · ¡Juego completado!
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
                Դուք անցաք բոլոր {totalQuestions} հարցերը։ Սեղմեք ցանկացած իսպաներեն նախադասության վրա՝ հայերեն թարգմանությունը տեսնելու համար։
              </p>
            </div>

            <div className="flex items-center gap-4 rounded-xl border border-[#D4AF37]/35 bg-[#081228] px-6 py-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#F5C542]">
                <Trophy className="h-6 w-6" />
              </div>
              <div>
                <div className="text-xs text-slate-400">Շահած գումարը · Premio</div>
                <div className="font-mono-num text-2xl font-bold text-[#F5C542] sm:text-3xl">
                  {formatEuro(currentBank)}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 border-y border-white/10 py-6 sm:grid-cols-3">
            <div>
              <div className="text-xs text-slate-400">Ճիշտ պատասխաններ · Correctas</div>
              <div className="font-mono-num mt-1 text-2xl font-bold text-emerald-400">
                {correctCount} / {totalQuestions}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Սխալ պատասխաններ · Incorrectas</div>
              <div className="font-mono-num mt-1 text-2xl font-bold text-rose-400">
                {wrongCount}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Ճշգրտություն · Precisión</div>
              <div className="font-mono-num mt-1 text-2xl font-bold text-white">
                {accuracy}%
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-[#060D1F] transition-colors hover:bg-[#E5C158] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Խաղալ նորից · Играть снова
            </button>
            <button
              type="button"
              onClick={onSwitchToPractice}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageSquareText className="h-4 w-4 text-[#D4AF37]" />
              Հարց ու պատասխան · Практика Q&A
            </button>
            <button
              type="button"
              onClick={onBackToHub}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-slate-300 transition-colors hover:border-white/25 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              Բոլոր թեմաները · Все темы
            </button>
          </div>
        </div>

        {/* Review All Questions */}
        <div className="mt-8">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h3 className="text-lg font-semibold text-white">
              Հարցերի վերանայում · Разбор ответов
            </h3>
            <span className="text-xs text-slate-400">
              Սեղմեք իսպաներենի վրա՝ թարգմանության համար
            </span>
          </div>

          <div className="space-y-3">
            {topic.questions.map((q, idx) => {
              const rec = records[idx];
              const correctOpt = q.options.find((o) => o.key === q.correct);
              const selectedOpt = rec ? q.options.find((o) => o.key === rec.selected) : undefined;
              const qKey = `q-${q.id}`;
              const cKey = `c-${q.id}`;

              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-white/10 bg-[#0D1A36]/80 p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono-num text-slate-400">
                      #{String(q.id).padStart(2, '0')}
                    </span>
                    {rec?.isCorrect ? (
                      <span className="inline-flex items-center gap-1.5 font-medium text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Ճիշտ է · Верно ({rec.selected})
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 font-medium text-rose-400">
                        <XCircle className="h-3.5 w-3.5" />
                        Ընտրված՝ {rec?.selected ?? '—'} · Ճիշտը՝ {q.correct}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleSummaryKey(qKey)}
                    className="spanish-clickable mt-2 block text-left text-base font-medium text-white cursor-pointer"
                  >
                    {q.questionEs}
                  </button>
                  {summaryRevealed[qKey] && (
                    <p className="mt-1.5 text-sm text-[#FDE68A]">{q.questionHy}</p>
                  )}

                  <div className="mt-3 space-y-2 border-t border-white/10 pt-3 text-sm">
                    {!rec?.isCorrect && selectedOpt && (
                      <div className="text-rose-300/90">
                        <span className="font-semibold">Ձեր պատասխանը ({selectedOpt.key}): </span>
                        {selectedOpt.es}
                      </div>
                    )}
                    {correctOpt && (
                      <div>
                        <span className="font-semibold text-emerald-400">
                          Ճիշտ պատասխան ({correctOpt.key}):{' '}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleSummaryKey(cKey)}
                          className="spanish-clickable text-left text-emerald-200 cursor-pointer"
                        >
                          {correctOpt.es}
                        </button>
                        {summaryRevealed[cKey] && (
                          <p className="mt-1 text-sm text-[#FDE68A]">{correctOpt.hy}</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Compact Game Meta Strip (unboxed text + utility controls) */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-300">
          <span className="font-semibold text-white">{topic.titleEs}</span>
          <span aria-hidden="true" className="text-slate-500">·</span>
          <span className="text-[#FDE68A]">{topic.titleHy}</span>
          <span aria-hidden="true" className="text-slate-500">·</span>
          <span className="font-mono-num text-slate-300">
            Հարց {currentIndex + 1} / {totalQuestions}
          </span>
          <span aria-hidden="true" className="text-slate-500">·</span>
          <span className="font-mono-num font-semibold text-[#F5C542]">
            {formatEuro(currentBank)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleAllCurrentTranslations}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#D4AF37]/30 bg-[#111E3D] px-3.5 py-2 text-xs font-medium text-[#FDE68A] transition-colors hover:bg-[#192B54] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {allHyVisibleForCurrent ? (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                Թաքցնել հայերենը
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                Թարգմանել բոլորը
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-white/10 bg-[#111E3D] text-slate-300 transition-colors hover:border-white/25 hover:text-white cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-slate-500" />}
          </button>

          <button
            type="button"
            onClick={handleRestart}
            title="Սկսել նորից"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/10 bg-[#111E3D] px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-white/25 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Նորից
          </button>
        </div>
      </div>

      {/* Main Two-Column Millionaire Arena */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Primary Stage (8 cols) */}
        <div className="space-y-5 lg:col-span-8 xl:col-span-9">
          {/* Lifelines & Translation Hint Row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleUseFiftyFifty}
                disabled={fiftyUsesLeft <= 0 || isAnswered || eliminatedOptions.length > 0}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#D4AF37]/40 bg-[#111E3D] px-4 py-2 text-sm font-semibold text-[#F5C542] transition-colors hover:bg-[#1A2D59] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="font-mono-num">50:50</span>
                <span className="text-xs font-normal text-slate-300">({fiftyUsesLeft})</span>
              </button>

              <button
                type="button"
                onClick={handleUseAudiencePoll}
                disabled={audienceUsed || isAnswered || audiencePoll !== null}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[#D4AF37]/40 bg-[#111E3D] px-4 py-2 text-sm font-medium text-[#F5C542] transition-colors hover:bg-[#1A2D59] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BarChart3 className="h-4 w-4" />
                Դահլիճի օգնություն
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Languages className="h-4 w-4 text-[#D4AF37] shrink-0" />
              <span>Սեղմեք իսպաներենի վրա՝ հայերեն թարգմանության համար</span>
            </div>
          </div>

          {/* Audience Poll Panel (if active) */}
          {audiencePoll && (
            <div className="rounded-xl border border-[#D4AF37]/30 bg-[#0D1A36] p-4">
              <div className="mb-3 flex items-center justify-between text-xs font-medium text-[#FDE68A]">
                <span>Դահլիճի քվեարկությունը · Opinión del público</span>
                <span className="text-slate-400">100%</span>
              </div>
              <div className="grid grid-cols-4 gap-3">
                {(['A', 'B', 'C', 'D'] as OptionKey[]).map((key) => {
                  const pct = audiencePoll[key];
                  return (
                    <div key={key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-white">{key}</span>
                        <span className="font-mono-num text-slate-300">{pct}%</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-[#D4AF37] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Question Box */}
          <div className="relative overflow-hidden rounded-2xl border border-[#D4AF37]/40 bg-[#0E1C3A] p-6 sm:p-8">
            <div className="mb-4 flex items-center justify-between gap-4">
              <span className="text-xs font-medium text-[#D4AF37]">
                Հարց {currentQuestion.id} · {formatEuro(prizeLadder[currentIndex])}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakSpanish(currentQuestion.questionEs)}
                  title="Լսել իսպաներենով · Escuchar"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition-colors hover:border-[#D4AF37]/50 hover:text-[#FDE68A] cursor-pointer"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={toggleQuestionTranslation}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-[#D4AF37]/50 hover:text-[#FDE68A] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Languages className="h-3.5 w-3.5 text-[#D4AF37]" />
                  {showQuestionHy ? 'Թաքցնել' : 'Հայերեն'}
                </button>
              </div>
            </div>

            {/* Clickable Spanish Question */}
            <button
              type="button"
              onClick={toggleQuestionTranslation}
              className="spanish-clickable block w-full text-left font-display text-xl font-semibold leading-snug text-white sm:text-2xl cursor-pointer"
            >
              {currentQuestion.questionEs}
            </button>

            {/* Revealed Armenian Translation */}
            {showQuestionHy && (
              <div className="mt-4 border-t border-white/10 pt-4 text-base leading-relaxed text-[#FDE68A]">
                {currentQuestion.questionHy}
              </div>
            )}
          </div>

          {/* Options Grid (A, B, C, D) */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {currentQuestion.options.map((opt) => {
              const isEliminated = eliminatedOptions.includes(opt.key);
              const isChosen = selectedOption === opt.key;
              const isTrueCorrect = opt.key === currentQuestion.correct;
              const showHy = revealedOptionsHy[opt.key];

              let containerStyle =
                'border-white/15 bg-[#0D1A36] hover:border-[#D4AF37]/50';
              let diamondStyle =
                'bg-[#D4AF37]/15 text-[#F5C542] border-[#D4AF37]/50';

              if (isEliminated) {
                containerStyle = 'border-white/5 bg-[#081022]/60 opacity-35';
              } else if (isAnswered) {
                if (isTrueCorrect) {
                  containerStyle = 'border-emerald-400/80 bg-emerald-950/55';
                  diamondStyle = 'bg-emerald-500 text-[#060D1F] border-emerald-400';
                } else if (isChosen && !isTrueCorrect) {
                  containerStyle = 'border-rose-400/80 bg-rose-950/50';
                  diamondStyle = 'bg-rose-500 text-white border-rose-400';
                } else {
                  containerStyle = 'border-white/10 bg-[#0A142B]/70 opacity-65';
                }
              }

              return (
                <div
                  key={opt.key}
                  className={`flex flex-col justify-between rounded-2xl border p-4 transition-all duration-150 ${containerStyle}`}
                >
                  <div className="flex items-start gap-3.5">
                    {/* Letter Diamond — clicks to lock in answer */}
                    <button
                      type="button"
                      disabled={isAnswered || isEliminated}
                      onClick={() => handleSelectAnswer(opt.key)}
                      title={`Ընտրել ${opt.key}`}
                      className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border font-display text-base font-bold transition-transform hover:scale-105 disabled:hover:scale-100 cursor-pointer disabled:cursor-default ${diamondStyle}`}
                    >
                      {opt.key}
                    </button>

                    {/* Clickable Spanish Option Text -> opens Armenian translation */}
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        disabled={isEliminated}
                        onClick={() => toggleOptionTranslation(opt.key)}
                        className="spanish-clickable block w-full text-left text-[15px] font-medium leading-relaxed text-white disabled:cursor-not-allowed cursor-pointer"
                      >
                        {opt.es}
                      </button>

                      {showHy && !isEliminated && (
                        <p className="mt-2 border-t border-white/10 pt-2 text-sm leading-relaxed text-[#FDE68A]">
                          {opt.hy}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Option Action Footer */}
                  {!isEliminated && (
                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => speakSpanish(opt.es)}
                          title="Լսել · Escuchar"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-[#FDE68A] cursor-pointer"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleOptionTranslation(opt.key)}
                          className="inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2 py-1 text-xs text-slate-400 transition-colors hover:bg-white/5 hover:text-[#FDE68A] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Languages className="h-3.5 w-3.5" />
                          {showHy ? 'Թաքցնել' : 'Թարգմանել'}
                        </button>
                      </div>

                      {!isAnswered ? (
                        <button
                          type="button"
                          onClick={() => handleSelectAnswer(opt.key)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#D4AF37]/15 px-3.5 py-1.5 text-xs font-semibold text-[#F5C542] transition-colors hover:bg-[#D4AF37] hover:text-[#060D1F] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Ընտրել {opt.key}
                        </button>
                      ) : isTrueCorrect ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                          <CheckCircle2 className="h-4 w-4" />
                          Ճիշտ պատասխան
                        </span>
                      ) : isChosen ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-400">
                          <XCircle className="h-4 w-4" />
                          Սխալ պատասխան
                        </span>
                      ) : null}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Feedback & Continue Bar (ALWAYS continues even when wrong!) */}
          {isAnswered && (
            <div
              className={`flex flex-col gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between ${
                isCurrentCorrect
                  ? 'border-emerald-400/40 bg-emerald-950/35'
                  : 'border-amber-400/40 bg-[#171E36]'
              }`}
            >
              <div className="flex items-start gap-3">
                {isCurrentCorrect ? (
                  <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400" />
                ) : (
                  <Sparkles className="mt-0.5 h-6 w-6 shrink-0 text-[#F5C542]" />
                )}
                <div>
                  <div className="text-base font-semibold text-white">
                    {isCurrentCorrect
                      ? 'Հրաշալի է։ Ճիշտ պատասխան · ¡Correcto!'
                      : `Սխալ պատասխան (${selectedOption}), բայց խաղը շարունակվում է։`}
                  </div>
                  <p className="mt-1 text-sm text-slate-300">
                    {isCurrentCorrect
                      ? `Ձեր բանկը հիմա ${formatEuro(currentBank)} է։ Անցեք հաջորդ հարցին։`
                      : `Ճիշտ տարբերակը ${currentQuestion.correct}-ն է։ Ձեր վաստակած գումարը (${formatEuro(currentBank)}) պահպանվում է — շարունակեք խաղը։`}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleNextQuestion}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-[#060D1F] transition-colors hover:bg-[#E6C35A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {currentIndex + 1 >= totalQuestions ? 'Ամփոփել արդյունքը' : 'Հաջորդ հարցը'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Right: Prize Ladder Sidebar (4 cols) */}
        <aside className="rounded-2xl border border-white/10 bg-[#0B1530] p-4 sm:p-5 lg:col-span-4 xl:col-span-3">
          <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="text-sm font-semibold text-white">
              Մրցանակային սանդղակ
            </h3>
            <span className="font-mono-num text-xs text-[#F5C542]">
              {correctCount}/{totalQuestions}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1 sm:grid-cols-4 lg:grid-cols-1">
            {[...prizeLadder]
              .map((amount, idx) => ({ amount, idx }))
              .reverse()
              .map(({ amount, idx }) => {
                const isCurrent = idx === currentIndex;
                const rec = records[idx];
                const isMilestone = (idx + 1) % 5 === 0 || idx === prizeLadder.length - 1;

                return (
                  <div
                    key={idx}
                    className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                      isCurrent
                        ? 'bg-[#D4AF37] font-bold text-[#060D1F]'
                        : rec?.isCorrect
                          ? 'bg-emerald-500/10 text-emerald-300'
                          : rec && !rec.isCorrect
                            ? 'bg-rose-500/10 text-rose-300/80'
                            : isMilestone
                              ? 'text-[#FDE68A]'
                              : 'text-slate-400'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num w-5 text-[11px] opacity-80">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-mono-num">{formatEuro(amount)}</span>
                    </div>

                    <span className="flex h-4 w-4 items-center justify-center">
                      {rec?.isCorrect ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : rec && !rec.isCorrect ? (
                        <X className="h-3.5 w-3.5 text-rose-400" />
                      ) : isCurrent ? (
                        <span className="h-1.5 w-1.5 rotate-45 bg-[#060D1F]" />
                      ) : null}
                    </span>
                  </div>
                );
              })}
          </div>
        </aside>
      </div>
    </div>
  );
}
