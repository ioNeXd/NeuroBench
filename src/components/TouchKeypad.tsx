import { Delete } from 'lucide-react';
import { sensory } from '../core/audio';

interface TouchKeypadProps {
  onDigit: (digit: string) => void;
  onBackspace: () => void;
  onSubmit: () => void;
  submitLabel: string;
  disabled?: boolean;
}

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export function TouchKeypad({
  onDigit,
  onBackspace,
  onSubmit,
  submitLabel,
  disabled = false,
}: TouchKeypadProps) {
  return (
    <div className="w-full max-w-xs mx-auto grid grid-cols-3 gap-2 select-none">
      {DIGITS.map((d) => (
        <button
          key={d}
          type="button"
          disabled={disabled}
          onPointerDown={(e) => {
            e.preventDefault();
            if (disabled) return;
            sensory.click();
            onDigit(d);
          }}
          className="min-h-[52px] rounded-xl bg-[#171E2E] border border-[#1E293B] text-xl font-mono font-semibold text-[#F1F5F9] active:scale-95 active:bg-[#1E293B] transition-transform tabular-nums"
        >
          {d}
        </button>
      ))}
      <button
        type="button"
        disabled={disabled}
        aria-label="Backspace"
        onPointerDown={(e) => {
          e.preventDefault();
          if (disabled) return;
          sensory.click();
          onBackspace();
        }}
        className="min-h-[52px] rounded-xl bg-[#111622] border border-[#1E293B] text-[#94A3B8] flex items-center justify-center active:scale-95 transition-transform"
      >
        <Delete className="w-5 h-5" />
      </button>
      <button
        type="button"
        disabled={disabled}
        onPointerDown={(e) => {
          e.preventDefault();
          if (disabled) return;
          sensory.click();
          onDigit('0');
        }}
        className="min-h-[52px] rounded-xl bg-[#171E2E] border border-[#1E293B] text-xl font-mono font-semibold text-[#F1F5F9] active:scale-95 active:bg-[#1E293B] transition-transform tabular-nums"
      >
        0
      </button>
      <button
        type="button"
        disabled={disabled}
        onPointerDown={(e) => {
          e.preventDefault();
          if (disabled) return;
          sensory.click();
          onSubmit();
        }}
        className="min-h-[52px] rounded-xl bg-[#06B6D4] text-[#07090E] text-sm font-semibold active:scale-95 transition-transform whitespace-nowrap"
      >
        {submitLabel}
      </button>
    </div>
  );
}
