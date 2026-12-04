import { useState } from 'react';
import {
  Building2,
  Compass,
  Languages,
  MessageSquareText,
  Plane,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import { airportTopic } from './dataAirport';
import { directionsTopic } from './dataDirections';
import { hotelTopic } from './dataHotel';
import MillionaireGame from './MillionaireGame';
import PracticeMode from './PracticeMode';
import { AppMode, TopicData, TopicId } from './types';

const TOPICS: TopicData[] = [airportTopic, hotelTopic, directionsTopic];

function TopicMotif({ topicId }: { topicId: TopicId }) {
  if (topicId === 'airport') {
    return (
      <div className="relative flex h-32 items-center justify-between overflow-hidden rounded-xl border border-white/10 bg-[#081228] px-6">
        <svg
          viewBox="0 0 240 100"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
          aria-hidden="true"
        >
          <path
            d="M-10 82 Q 80 18, 250 32"
            fill="none"
            stroke="#D4AF37"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <circle cx="192" cy="30" r="24" fill="none" stroke="#60A5FA" strokeWidth="0.9" />
          <circle cx="192" cy="30" r="10" fill="none" stroke="#D4AF37" strokeWidth="1" />
        </svg>
        <div className="relative z-10">
          <div className="font-mono-num text-xs text-[#D4AF37]">01 · A2–B1</div>
          <div className="mt-1 font-display text-lg font-semibold text-white">
            En el aeropuerto
          </div>
          <div className="text-sm text-[#FDE68A]">Օդանավակայանում</div>
        </div>
        <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-[#111E3D] text-[#F5C542]">
          <Plane className="h-6 w-6" />
        </div>
      </div>
    );
  }

  if (topicId === 'hotel') {
    return (
      <div className="relative flex h-32 items-center justify-between overflow-hidden rounded-xl border border-white/10 bg-[#081228] px-6">
        <svg
          viewBox="0 0 240 100"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
          aria-hidden="true"
        >
          <rect x="145" y="18" width="70" height="82" fill="none" stroke="#D4AF37" strokeWidth="1" />
          <path d="M165 100 V62 A15 15 0 0 1 195 62 V100" fill="none" stroke="#60A5FA" strokeWidth="1" />
          <line x1="20" y1="78" x2="230" y2="78" stroke="#D4AF37" strokeWidth="0.8" strokeDasharray="3 5" />
        </svg>
        <div className="relative z-10">
          <div className="font-mono-num text-xs text-[#D4AF37]">02 · A2–B1</div>
          <div className="mt-1 font-display text-lg font-semibold text-white">
            En el hotel
          </div>
          <div className="text-sm text-[#FDE68A]">Հյուրանոցում</div>
        </div>
        <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-[#111E3D] text-[#F5C542]">
          <Building2 className="h-6 w-6" />
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-32 items-center justify-between overflow-hidden rounded-xl border border-white/10 bg-[#081228] px-6">
      <svg
        viewBox="0 0 240 100"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        aria-hidden="true"
      >
        <path
          d="M15 80 L75 65 L125 30 L185 45 L225 18"
          fill="none"
          stroke="#D4AF37"
          strokeWidth="1.2"
        />
        <circle cx="75" cy="65" r="3" fill="#D4AF37" />
        <circle cx="125" cy="30" r="3" fill="#60A5FA" />
        <circle cx="185" cy="45" r="4" fill="#D4AF37" />
      </svg>
      <div className="relative z-10">
        <div className="font-mono-num text-xs text-[#D4AF37]">03 · A2</div>
        <div className="mt-1 font-display text-lg font-semibold text-white">
          Preguntar por el camino
        </div>
        <div className="text-sm text-[#FDE68A]">Ճանապարհ հարցնել</div>
      </div>
      <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-[#111E3D] text-[#F5C542]">
        <Compass className="h-6 w-6" />
      </div>
    </div>
  );
}

export default function App() {
  const [mode, setMode] = useState<AppMode>('hub');
  const [activeTopicId, setActiveTopicId] = useState<TopicId>('airport');
  const [showTitleHy, setShowTitleHy] = useState(false);

  const activeTopic = TOPICS.find((t) => t.id === activeTopicId) ?? airportTopic;

  function openTopic(topicId: TopicId, targetMode: 'millionaire' | 'practice') {
    setActiveTopicId(topicId);
    setMode(targetMode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="studio-backdrop flex min-h-screen flex-col text-[#F8FAFC]">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#060D1F]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setMode('hub')}
            className="font-display text-base font-bold tracking-tight text-white transition-colors hover:text-[#F5C542] sm:text-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            ¿Quién quiere ser millonario?
          </button>

          {/* Zone 2: Concise single-line nav links */}
          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-300 md:flex">
            <button
              type="button"
              onClick={() => setMode('hub')}
              className={`transition-colors hover:text-white whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'hub' ? 'text-[#F5C542]' : ''
              }`}
            >
              Գլխավոր
            </button>
            <button
              type="button"
              onClick={() => openTopic('airport', mode === 'practice' ? 'practice' : 'millionaire')}
              className={`transition-colors hover:text-white whitespace-nowrap shrink-0 cursor-pointer ${
                mode !== 'hub' && activeTopicId === 'airport' ? 'text-[#F5C542]' : ''
              }`}
            >
              Օդանավակայան
            </button>
            <button
              type="button"
              onClick={() => openTopic('hotel', mode === 'practice' ? 'practice' : 'millionaire')}
              className={`transition-colors hover:text-white whitespace-nowrap shrink-0 cursor-pointer ${
                mode !== 'hub' && activeTopicId === 'hotel' ? 'text-[#F5C542]' : ''
              }`}
            >
              Հյուրանոց
            </button>
            <button
              type="button"
              onClick={() => openTopic('directions', mode === 'practice' ? 'practice' : 'millionaire')}
              className={`transition-colors hover:text-white whitespace-nowrap shrink-0 cursor-pointer ${
                mode !== 'hub' && activeTopicId === 'directions' ? 'text-[#F5C542]' : ''
              }`}
            >
              Ճանապարհ
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            {mode === 'hub' ? (
              <button
                type="button"
                onClick={() => openTopic('airport', 'millionaire')}
                className="min-h-[40px] rounded-lg bg-[#D4AF37] px-4 py-2 text-xs font-semibold text-[#060D1F] transition-colors hover:bg-[#E5C158] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Սկսել խաղը
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMode('hub')}
                className="min-h-[40px] rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Բոլոր թեմաները
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Secondary Workspace Bar (only when inside a Topic) */}
      {mode !== 'hub' && (
        <div className="border-b border-white/10 bg-[#0A152E]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
            {/* Topic Switcher */}
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {TOPICS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTopicId(t.id)}
                  className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTopicId === t.id
                      ? 'bg-white/12 text-white'
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  {t.titleEs}
                </button>
              ))}
            </div>

            {/* Mode Segmented Switcher */}
            <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#060D1F] p-1">
              <button
                type="button"
                onClick={() => setMode('millionaire')}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'millionaire'
                    ? 'bg-[#D4AF37] text-[#060D1F]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Trophy className="h-3.5 w-3.5" />
                Միլիոնատեր
              </button>
              <button
                type="button"
                onClick={() => setMode('practice')}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'practice'
                    ? 'bg-[#D4AF37] text-[#060D1F]'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <MessageSquareText className="h-3.5 w-3.5" />
                Հարց ու պատասխան
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">
        {mode === 'hub' && (
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
            {/* Hero Header */}
            <section className="mx-auto max-w-4xl text-center">
              <p className="text-xs font-medium text-[#D4AF37]">
                Español ↔ Հայերեն · Nivel A2–B1 · 55 preguntas y 129 diálogos
              </p>
              <h1
                className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                <button
                  type="button"
                  onClick={() => setShowTitleHy((prev) => !prev)}
                  className="spanish-clickable text-center cursor-pointer"
                >
                  ¿Quién quiere ser millonario?
                  <span className="mt-1 block text-[#F5C542]">
                    y práctica de conversación
                  </span>
                </button>
              </h1>
              {showTitleHy && (
                <p className="mt-2.5 text-base font-medium text-[#FDE68A]">
                  Ո՞վ է ուզում դառնալ միլիոնատեր և խոսակցական պրակտիկա
                </p>
              )}
              <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
                Ընտրեք թեման և խաղացեք իրական իրավիճակներով կամ պարապեք «Հարց ու պատասխան» բաժնում։ Սեղմեք ցանկացած իսպաներեն տեքստի վրա՝ անմիջապես բացելու հայերեն թարգմանությունը։
              </p>

              {/* Two Core Rules Strip */}
              <div className="mx-auto mt-8 grid max-w-3xl grid-cols-1 gap-4 text-left sm:grid-cols-2">
                <div className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-[#0D1A36]/80 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#F5C542]">
                    <Languages className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">
                      Թարգմանություն մեկ սեղմումով
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      Սեղմեք իսպաներեն հարցի կամ տարբերակի վրա՝ հայերեն թարգմանությունը տեսնելու համար։
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-[#0D1A36]/80 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-white">
                      Խաղը շարունակվում է նաև սխալի դեպքում
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      Սխալ պատասխանը չի դադարեցնում խաղը․ ցույց է տրվում ճիշտ տարբերակը, և դուք շարունակում եք մինչև վերջ։
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Three Topic Cards */}
            <section className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {TOPICS.map((topic) => {
                const totalQa = topic.practiceSections.reduce(
                  (sum, sec) => sum + sec.items.length,
                  0
                );

                return (
                  <article
                    key={topic.id}
                    className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#0D1A36] p-5 transition-colors hover:border-[#D4AF37]/40"
                  >
                    <div>
                      <TopicMotif topicId={topic.id} />

                      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                        <span className="font-mono-num text-[#F5C542]">
                          {topic.questions.length} հարց Միլիոնատեր
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num text-slate-300">
                          {totalQa} հարց ու պատասխան
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{topic.practiceSections.length} բաժին</span>
                      </div>

                      <p className="mt-3 text-sm leading-relaxed text-slate-300">
                        {topic.quizDescription}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-col gap-2.5 border-t border-white/10 pt-5">
                      <button
                        type="button"
                        onClick={() => openTopic(topic.id, 'millionaire')}
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#D4AF37] px-4 py-2.5 text-sm font-semibold text-[#060D1F] transition-colors hover:bg-[#E5C158] whitespace-nowrap cursor-pointer"
                      >
                        <Trophy className="h-4 w-4" />
                        Խաղալ «Միլիոնատեր»
                      </button>

                      <button
                        type="button"
                        onClick={() => openTopic(topic.id, 'practice')}
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:border-[#D4AF37]/50 hover:bg-white/10 whitespace-nowrap cursor-pointer"
                      >
                        <MessageSquareText className="h-4 w-4 text-[#D4AF37]" />
                        Պրակտիկա՝ Հարց ու պատասխան
                      </button>
                    </div>
                  </article>
                );
              })}
            </section>
          </div>
        )}

        {mode === 'millionaire' && (
          <MillionaireGame
            key={activeTopic.id}
            topic={activeTopic}
            onBackToHub={() => setMode('hub')}
            onSwitchToPractice={() => setMode('practice')}
          />
        )}

        {mode === 'practice' && (
          <PracticeMode
            key={activeTopic.id}
            topic={activeTopic}
            onSwitchToMillionaire={() => setMode('millionaire')}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="mt-auto border-t border-white/10 py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-slate-400 sm:px-6 lg:px-8">
          <span>¿Quién quiere ser millonario? · Práctica de español (A2–B1)</span>
          <span>En el aeropuerto · En el hotel · Preguntar por el camino</span>
        </div>
      </footer>
    </div>
  );
}
