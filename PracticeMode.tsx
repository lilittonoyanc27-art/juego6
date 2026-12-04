import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Languages,
  Layers,
  List,
  Shuffle,
  Trophy,
  Volume2,
} from 'lucide-react';
import { playTranslateClick, speakSpanish } from './soundFx';
import { PracticePair, TopicData } from './types';

interface PracticeModeProps {
  topic: TopicData;
  onSwitchToMillionaire: () => void;
}

interface FlatPracticeItem extends PracticePair {
  sectionNumber: number;
  sectionTitleEs: string;
  sectionTitleHy: string;
}

export default function PracticeMode({
  topic,
  onSwitchToMillionaire,
}: PracticeModeProps) {
  const [viewMode, setViewMode] = useState<'list' | 'cards'>('list');
  const [activeSectionId, setActiveSectionId] = useState<string>('all');
  const [rolesSwapped, setRolesSwapped] = useState(false);

  // Translation reveal states: key format `q-{id}` and `a-{id}`
  const [revealedHy, setRevealedHy] = useState<Record<string, boolean>>({});
  // In list mode, allow hiding Spanish answers for self-testing
  const [hideAnswers, setHideAnswers] = useState(false);
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({});

  // Card mode state
  const [cardIndex, setCardIndex] = useState(0);
  const [cardShowAnswer, setCardShowAnswer] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);
  const [practicedIds, setPracticedIds] = useState<Record<number, boolean>>({});

  const allItems: FlatPracticeItem[] = useMemo(() => {
    return topic.practiceSections.flatMap((sec) =>
      sec.items.map((item) => ({
        ...item,
        sectionNumber: sec.number,
        sectionTitleEs: sec.titleEs,
        sectionTitleHy: sec.titleHy,
      }))
    );
  }, [topic]);

  const filteredSections = useMemo(() => {
    if (activeSectionId === 'all') return topic.practiceSections;
    return topic.practiceSections.filter((s) => s.id === activeSectionId);
  }, [topic, activeSectionId]);

  const cardDeck: FlatPracticeItem[] = useMemo(() => {
    const base =
      activeSectionId === 'all'
        ? allItems
        : allItems.filter((item) => {
            const sec = topic.practiceSections.find((s) => s.id === activeSectionId);
            return sec ? item.sectionNumber === sec.number : true;
          });

    if (!isShuffled) return base;
    return [...base].sort((a, b) => {
      const hashA = (a.id * 2654435761) % 997;
      const hashB = (b.id * 2654435761) % 997;
      return hashA - hashB;
    });
  }, [allItems, activeSectionId, topic.practiceSections, isShuffled]);

  const safeCardIndex = Math.min(cardIndex, Math.max(cardDeck.length - 1, 0));
  const currentCard = cardDeck[safeCardIndex];

  const visibleItemIds = useMemo(
    () => filteredSections.flatMap((s) => s.items.map((i) => i.id)),
    [filteredSections]
  );

  const allVisibleHyShown = useMemo(() => {
    if (visibleItemIds.length === 0) return false;
    return visibleItemIds.every((id) => revealedHy[`q-${id}`] && revealedHy[`a-${id}`]);
  }, [visibleItemIds, revealedHy]);

  const practicedCount = useMemo(
    () => Object.values(practicedIds).filter(Boolean).length,
    [practicedIds]
  );

  function toggleHy(key: string) {
    playTranslateClick(true);
    setRevealedHy((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function toggleAllVisibleHy() {
    playTranslateClick(true);
    const nextVal = !allVisibleHyShown;
    setRevealedHy((prev) => {
      const updated = { ...prev };
      visibleItemIds.forEach((id) => {
        updated[`q-${id}`] = nextVal;
        updated[`a-${id}`] = nextVal;
      });
      return updated;
    });
  }

  function handleSelectSection(sectionId: string) {
    setActiveSectionId(sectionId);
    setCardIndex(0);
    setCardShowAnswer(false);
  }

  function togglePracticed(id: number) {
    setPracticedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function goPrevCard() {
    setCardIndex((prev) => (prev <= 0 ? cardDeck.length - 1 : prev - 1));
    setCardShowAnswer(false);
  }

  function goNextCard() {
    setCardIndex((prev) => (prev + 1 >= cardDeck.length ? 0 : prev + 1));
    setCardShowAnswer(false);
  }

  const questionRole = rolesSwapped
    ? { who: 'Ուսանող · Ученик', label: `${topic.roleA.es} (${topic.roleA.hy})` }
    : { who: 'Ուսուցիչ · Преподаватель', label: `${topic.roleA.es} (${topic.roleA.hy})` };

  const answerRole = rolesSwapped
    ? { who: 'Ուսուցիչ · Преподаватель', label: `${topic.roleB.es} (${topic.roleB.hy})` }
    : { who: 'Ուսանող · Ученик', label: `${topic.roleB.es} (${topic.roleB.hy})` };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Header Section */}
      <div className="flex flex-col gap-5 border-b border-white/10 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-medium text-[#D4AF37]">
            {topic.practiceSubtitle} · {topic.level} · {allItems.length} երկխոսություն
          </p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {topic.titleEs} — {topic.titleHy}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
            {topic.practiceDescription}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Segmented View Toggle */}
          <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#0D1A36] p-1">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-[#D4AF37] text-[#060D1F]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Ցուցակ · Список
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-[#D4AF37] text-[#060D1F]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Քարտեր · Карточки
            </button>
          </div>

          <button
            type="button"
            onClick={onSwitchToMillionaire}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D4AF37]/35 bg-[#111E3D] px-4 py-2 text-xs font-semibold text-[#F5C542] transition-colors hover:bg-[#192B54] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trophy className="h-3.5 w-3.5" />
            Խաղալ Միլիոնատեր
          </button>
        </div>
      </div>

      {/* Role-Play Bar + Practice Utility Controls */}
      <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#0D1A36]/90 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
          <div>
            <span className="text-slate-400">Հարցնում է · Вопрос: </span>
            <span className="font-semibold text-white">{questionRole.who}</span>
            <span className="text-slate-400"> — {questionRole.label}</span>
          </div>
          <div>
            <span className="text-slate-400">Պատասխանում է · Ответ: </span>
            <span className="font-semibold text-[#FDE68A]">{answerRole.who}</span>
            <span className="text-slate-400"> — {answerRole.label}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setRolesSwapped((prev) => !prev)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:border-[#D4AF37]/50 hover:text-[#FDE68A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeftRight className="h-3.5 w-3.5 text-[#D4AF37]" />
            Փոխել դերերը
          </button>

          {viewMode === 'list' && (
            <>
              <button
                type="button"
                onClick={toggleAllVisibleHy}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D4AF37]/30 bg-[#111E3D] px-3 py-1.5 text-xs font-medium text-[#FDE68A] transition-colors hover:bg-[#192B54] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Languages className="h-3.5 w-3.5" />
                {allVisibleHyShown ? 'Թաքցնել հայերենը' : 'Թարգմանել բոլորը'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setHideAnswers((prev) => !prev);
                  setRevealedAnswers({});
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {hideAnswers ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                {hideAnswers ? 'Ցույց տալ պատասխանները' : 'Թաքցնել պատասխանները'}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Subcategory Filter Buttons */}
      <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => handleSelectSection('all')}
          className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeSectionId === 'all'
              ? 'bg-[#D4AF37] text-[#060D1F]'
              : 'border border-white/10 bg-[#0D1A36] text-slate-300 hover:border-white/25 hover:text-white'
          }`}
        >
          Բոլորը ({allItems.length})
        </button>

        {topic.practiceSections.map((sec) => (
          <button
            key={sec.id}
            type="button"
            onClick={() => handleSelectSection(sec.id)}
            className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeSectionId === sec.id
                ? 'bg-[#D4AF37] text-[#060D1F]'
                : 'border border-white/10 bg-[#0D1A36] text-slate-300 hover:border-white/25 hover:text-white'
            }`}
          >
            {sec.number}. {sec.titleEs} ({sec.items.length})
          </button>
        ))}
      </div>

      {/* Translation Hint Line */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <Languages className="h-3.5 w-3.5 text-[#D4AF37]" />
          Սեղմեք ցանկացած իսպաներեն հարցի կամ պատասխանի վրա՝ հայերեն թարգմանությունը բացելու համար։
        </span>
        <span className="font-mono-num text-slate-300">
          Պարապած՝ {practicedCount} / {allItems.length}
        </span>
      </div>

      {/* VIEW 1: DIALOGUE LIST */}
      {viewMode === 'list' && (
        <div className="mt-6 space-y-10">
          {filteredSections.map((section) => (
            <section key={section.id}>
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-2.5">
                <h3 className="font-display text-lg font-semibold text-white">
                  {section.number}. {section.titleEs}
                  <span className="ml-2.5 font-normal text-[#FDE68A]">
                    — {section.titleHy}
                  </span>
                </h3>
                <span className="font-mono-num text-xs text-slate-400">
                  {section.items.length} հարց
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {section.items.map((item) => {
                  const qOpen = Boolean(revealedHy[`q-${item.id}`]);
                  const aOpen = Boolean(revealedHy[`a-${item.id}`]);
                  const isAnswerHidden = hideAnswers && !revealedAnswers[item.id];
                  const isDone = Boolean(practicedIds[item.id]);

                  return (
                    <article
                      key={item.id}
                      className={`flex flex-col justify-between rounded-2xl border p-5 transition-colors ${
                        isDone
                          ? 'border-emerald-400/35 bg-[#0D2129]/70'
                          : 'border-white/10 bg-[#0D1A36]'
                      }`}
                    >
                      {/* Question Block */}
                      <div>
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="font-mono-num text-xs text-slate-400">
                            {String(item.id).padStart(2, '0')} · {questionRole.who}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => speakSpanish(item.questionEs)}
                              title="Լսել հարցը"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-[#FDE68A] cursor-pointer"
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => togglePracticed(item.id)}
                              title={isDone ? 'Պարապած է' : 'Նշել որպես պարապած'}
                              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                                isDone
                                  ? 'text-emerald-400 hover:bg-emerald-500/15'
                                  : 'text-slate-500 hover:bg-white/10 hover:text-slate-200'
                              }`}
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleHy(`q-${item.id}`)}
                          className="spanish-clickable block w-full text-left text-[15px] font-semibold leading-relaxed text-white cursor-pointer"
                        >
                          {item.questionEs}
                        </button>

                        {qOpen && (
                          <p className="mt-1.5 text-sm leading-relaxed text-[#FDE68A]">
                            {item.questionHy}
                          </p>
                        )}
                      </div>

                      {/* Answer Block */}
                      <div className="mt-4 border-t border-white/10 pt-4">
                        <div className="mb-1.5 flex items-center justify-between gap-2">
                          <span className="text-xs text-slate-400">{answerRole.who}</span>
                          {!isAnswerHidden && (
                            <button
                              type="button"
                              onClick={() => speakSpanish(item.answerEs)}
                              title="Լսել պատասխանը"
                              className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-[#FDE68A] cursor-pointer"
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>

                        {isAnswerHidden ? (
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedAnswers((prev) => ({ ...prev, [item.id]: true }))
                            }
                            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[#D4AF37]/30 bg-[#111E3D] px-3.5 py-1.5 text-xs font-medium text-[#FDE68A] transition-colors hover:bg-[#192B54] cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Ցույց տալ պատասխանը
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => toggleHy(`a-${item.id}`)}
                              className="spanish-clickable block w-full text-left text-[15px] leading-relaxed text-slate-100 cursor-pointer"
                            >
                              — {item.answerEs}
                            </button>

                            {aOpen && (
                              <p className="mt-1.5 text-sm leading-relaxed text-[#FDE68A]">
                                — {item.answerHy}
                              </p>
                            )}
                          </>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* VIEW 2: INTERACTIVE FLASHCARD TRAINER */}
      {viewMode === 'cards' && currentCard && (
        <div className="mx-auto mt-6 max-w-3xl">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-300">
              <span className="font-mono-num font-semibold text-white">
                Քարտ {safeCardIndex + 1} / {cardDeck.length}
              </span>
              <span className="mx-2 text-slate-500">·</span>
              <span>
                {currentCard.sectionNumber}. {currentCard.sectionTitleEs} ({currentCard.sectionTitleHy})
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsShuffled((prev) => !prev);
                  setCardIndex(0);
                  setCardShowAnswer(false);
                }}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isShuffled
                    ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#FDE68A]'
                    : 'border-white/10 bg-[#0D1A36] text-slate-300 hover:border-white/25'
                }`}
              >
                <Shuffle className="h-3.5 w-3.5" />
                Խառնել
              </button>

              <button
                type="button"
                onClick={() => togglePracticed(currentCard.id)}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  practicedIds[currentCard.id]
                    ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300'
                    : 'border-white/10 bg-[#0D1A36] text-slate-300 hover:border-white/25'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {practicedIds[currentCard.id] ? 'Պարապած է' : 'Նշել պարապած'}
              </button>
            </div>
          </div>

          {/* Large Focused Dialogue Card */}
          <div className="rounded-2xl border border-[#D4AF37]/35 bg-[#0D1A36] p-6 sm:p-8">
            {/* Question Zone */}
            <div>
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#D4AF37]">
                  #{currentCard.id} · {questionRole.who} ({topic.roleA.es})
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => speakSpanish(currentCard.questionEs)}
                    title="Լսել հարցը"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:text-[#FDE68A] cursor-pointer"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleHy(`q-${currentCard.id}`)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-200 hover:text-[#FDE68A] cursor-pointer"
                  >
                    <Languages className="h-3.5 w-3.5 text-[#D4AF37]" />
                    {revealedHy[`q-${currentCard.id}`] ? 'Թաքցնել' : 'Հայերեն'}
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleHy(`q-${currentCard.id}`)}
                className="spanish-clickable block w-full text-left font-display text-xl font-semibold leading-snug text-white sm:text-2xl cursor-pointer"
              >
                {currentCard.questionEs}
              </button>

              {revealedHy[`q-${currentCard.id}`] && (
                <p className="mt-3 text-base leading-relaxed text-[#FDE68A]">
                  {currentCard.questionHy}
                </p>
              )}
            </div>

            {/* Answer Zone */}
            <div className="mt-7 border-t border-white/10 pt-6">
              {!cardShowAnswer ? (
                <button
                  type="button"
                  onClick={() => setCardShowAnswer(true)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-[#060D1F] transition-colors hover:bg-[#E5C158] cursor-pointer"
                >
                  <Eye className="h-4 w-4" />
                  Ցույց տալ պատասխանը · Показать ответ
                </button>
              ) : (
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-emerald-400">
                      {answerRole.who} ({topic.roleB.es})
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => speakSpanish(currentCard.answerEs)}
                        title="Լսել պատասխանը"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:text-[#FDE68A] cursor-pointer"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleHy(`a-${currentCard.id}`)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-200 hover:text-[#FDE68A] cursor-pointer"
                      >
                        <Languages className="h-3.5 w-3.5 text-[#D4AF37]" />
                        {revealedHy[`a-${currentCard.id}`] ? 'Թաքցնել' : 'Հայերեն'}
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleHy(`a-${currentCard.id}`)}
                    className="spanish-clickable block w-full text-left text-lg font-medium leading-relaxed text-slate-100 sm:text-xl cursor-pointer"
                  >
                    — {currentCard.answerEs}
                  </button>

                  {revealedHy[`a-${currentCard.id}`] && (
                    <p className="mt-3 text-base leading-relaxed text-[#FDE68A]">
                      — {currentCard.answerHy}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Card Navigation Controls */}
          <div className="mt-5 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={goPrevCard}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-[#0D1A36] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-[#D4AF37]/50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              Նախորդը
            </button>

            <button
              type="button"
              onClick={goNextCard}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#D4AF37] px-5 py-2.5 text-sm font-semibold text-[#060D1F] transition-colors hover:bg-[#E5C158] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Հաջորդը
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
