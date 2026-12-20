import { useCallback, useEffect, useRef, useState } from 'react';
import { sensory } from '../../core/audio';
import type { GameArenaProps } from '../../core/types';
import { useBenchmarkStore } from '../../hooks/useBenchmarkStore';

type CardColor = 'cyan' | 'amber' | 'emerald' | 'rose';
type CardShape = 'circle' | 'triangle' | 'square' | 'diamond';
type RuleDim = 'color' | 'shape' | 'count';

interface WcstCard {
  color: CardColor;
  shape: CardShape;
  count: 1 | 2 | 3 | 4;
}

const REFERENCE_CARDS: WcstCard[] = [
  { color: 'cyan', shape: 'circle', count: 1 },
  { color: 'amber', shape: 'triangle', count: 2 },
  { color: 'emerald', shape: 'square', count: 3 },
  { color: 'rose', shape: 'diamond', count: 4 },
];

const COLORS: Record<CardColor, string> = {
  cyan: '#22D3EE',
  amber: '#F59E0B',
  emerald: '#10B981',
  rose: '#F43F5E',
};

const COLOR_LIST: CardColor[] = ['cyan', 'amber', 'emerald', 'rose'];
const SHAPE_LIST: CardShape[] = ['circle', 'triangle', 'square', 'diamond'];
const COUNT_LIST: Array<1 | 2 | 3 | 4> = [1, 2, 3, 4];
const RULE_ORDER: RuleDim[] = ['color', 'shape', 'count'];

const TOTAL_CARDS = 24;
const STREAK_TO_SHIFT = 5;

function makeStimulusCard(): WcstCard {
  // Choose distinct indices for color, shape, and count so each dimension points to a different reference pile
  const indices = [0, 1, 2, 3];
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return {
    color: COLOR_LIST[indices[0]],
    shape: SHAPE_LIST[indices[1]],
    count: COUNT_LIST[indices[2]],
  };
}

function matchesRule(card: WcstCard, refCard: WcstCard, rule: RuleDim): boolean {
  return card[rule] === refCard[rule];
}

function CardGlyphs({ card, compact = false }: { card: WcstCard; compact?: boolean }) {
  const fill = COLORS[card.color];
  const size = compact ? 18 : 24;

  const renderShape = (key: number) => {
    switch (card.shape) {
      case 'circle':
        return (
          <svg key={key} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9" fill={fill} />
          </svg>
        );
      case 'triangle':
        return (
          <svg key={key} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
            <polygon points="12,3 22,20 2,20" fill={fill} />
          </svg>
        );
      case 'square':
        return (
          <svg key={key} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
            <rect x="4" y="4" width="16" height="16" rx="2.5" fill={fill} />
          </svg>
        );
      case 'diamond':
        return (
          <svg key={key} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
            <polygon points="12,2 22,12 12,22 2,12" fill={fill} />
          </svg>
        );
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5 max-w-[68px]">
      {Array.from({ length: card.count }, (_, idx) => renderShape(idx))}
    </div>
  );
}

export default function WisconsinSortTest({ onComplete, onLiveStat }: GameArenaProps) {
  const { dict } = useBenchmarkStore();
  const [cardIndex, setCardIndex] = useState(0);
  const [currentCard, setCurrentCard] = useState<WcstCard>(() => makeStimulusCard());
  const [feedback, setFeedback] = useState<'idle' | 'ok' | 'err'>('idle');
  const [selectedPile, setSelectedPile] = useState<number | null>(null);

  const stateRef = useRef({
    ruleIdx: Math.floor(Math.random() * 3),
    prevRule: null as RuleDim | null,
    streak: 0,
    hits: 0,
    misses: 0,
    perseverativeErrors: 0,
    ruleShifts: 0,
    finished: false,
    locked: false,
  });

  useEffect(() => {
    onLiveStat?.(dict.arena.round, `${Math.min(cardIndex + 1, TOTAL_CARDS)} / ${TOTAL_CARDS}`);
  }, [cardIndex, dict.arena.round, onLiveStat]);

  const handleSort = useCallback(
    (pileIdx: number) => {
      const s = stateRef.current;
      if (s.finished || s.locked) return;
      s.locked = true;
      setSelectedPile(pileIdx);

      const activeRule = RULE_ORDER[s.ruleIdx];
      const refCard = REFERENCE_CARDS[pileIdx];
      const isCorrect = matchesRule(currentCard, refCard, activeRule);

      if (isCorrect) {
        s.hits += 1;
        s.streak += 1;
        sensory.hit(s.streak);
        setFeedback('ok');

        if (s.streak >= STREAK_TO_SHIFT) {
          s.prevRule = activeRule;
          s.ruleIdx = (s.ruleIdx + 1) % RULE_ORDER.length;
          s.streak = 0;
          s.ruleShifts += 1;
        }
      } else {
        s.misses += 1;
        s.streak = 0;
        if (s.prevRule && matchesRule(currentCard, refCard, s.prevRule)) {
          s.perseverativeErrors += 1;
        }
        sensory.error();
        setFeedback('err');
      }

      window.setTimeout(() => {
        const nextIdx = cardIndex + 1;
        if (nextIdx >= TOTAL_CARDS) {
          s.finished = true;
          const accuracy = Math.round((s.hits / TOTAL_CARDS) * 100);
          const net = Math.max(0, Math.round(s.hits - s.perseverativeErrors * 0.5));
          sensory.levelUp();
          onComplete({
            rawValue: net,
            secondaryMetrics: [
              { labelKey: 'accuracy', value: `${accuracy}%` },
              { labelKey: 'ruleShifts', value: String(s.ruleShifts) },
              { labelKey: 'perseveration', value: String(s.perseverativeErrors) },
            ],
          });
        } else {
          setCardIndex(nextIdx);
          setCurrentCard(makeStimulusCard());
          setFeedback('idle');
          setSelectedPile(null);
          s.locked = false;
        }
      }, 260);
    },
    [cardIndex, currentCard, onComplete],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const idx = ['1', '2', '3', '4'].indexOf(e.key);
      if (idx !== -1) {
        e.preventDefault();
        handleSort(idx);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSort]);

  return (
    <div className="flex-1 flex flex-col justify-between p-4 sm:p-7 select-none nb-instrument-grid">
      {/* Header hint */}
      <div className="flex items-center justify-between text-xs font-mono text-[#94A3B8]">
        <span>{dict.gameplay.wcstPrompt}</span>
        <span className="tabular-nums">
          {cardIndex + 1} / {TOTAL_CARDS}
        </span>
      </div>

      {/* 4 Reference Piles */}
      <div className="w-full max-w-2xl mx-auto grid grid-cols-4 gap-2.5 sm:gap-4 my-4">
        {REFERENCE_CARDS.map((refCard, idx) => {
          const isSelected = selectedPile === idx;
          const borderClass =
            isSelected && feedback === 'ok'
              ? 'border-[#10B981] bg-[#10B981]/12'
              : isSelected && feedback === 'err'
                ? 'border-[#F43F5E] bg-[#F43F5E]/12'
                : 'border-[#2E3D59] bg-[#0F141F] hover:border-[#06B6D4]';

          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleSort(idx)}
              className={`min-h-[104px] sm:min-h-[126px] p-2.5 rounded-xl border transition-colors flex flex-col items-center justify-between ${borderClass}`}
            >
              <span className="text-[11px] font-mono text-[#64748B] self-start">
                [{idx + 1}]
              </span>
              <CardGlyphs card={refCard} compact />
              <span className="h-2" aria-hidden="true" />
            </button>
          );
        })}
      </div>

      {/* Active Stimulus Card & Feedback Readout */}
      <div className="flex flex-col items-center justify-center gap-3 my-2">
        <div
          key={cardIndex}
          className={`w-36 h-44 sm:w-40 sm:h-48 rounded-xl bg-[#161D2C] border-2 flex flex-col items-center justify-center p-4 animate-nb-pop transition-colors ${
            feedback === 'ok'
              ? 'border-[#10B981]'
              : feedback === 'err'
                ? 'border-[#F43F5E] animate-nb-shake'
                : 'border-[#06B6D4]/70'
          }`}
        >
          <CardGlyphs card={currentCard} />
        </div>

        <div className="h-6 flex items-center justify-center text-xs font-mono font-semibold">
          {feedback === 'ok' && (
            <span className="text-[#10B981]">✓ {dict.gameplay.wcstCorrect}</span>
          )}
          {feedback === 'err' && (
            <span className="text-[#F43F5E]">✕ {dict.gameplay.wcstIncorrect}</span>
          )}
          {feedback === 'idle' && (
            <span className="text-[#64748B]">{dict.gameplay.wcstChoosePile}</span>
          )}
        </div>
      </div>
    </div>
  );
}
