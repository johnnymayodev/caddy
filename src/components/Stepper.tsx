import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "cn";
import { useRef } from "react";

type StepperProps = {
  label: string;
  lessLabel: string;
  moreLabel: string;
  /** Zero is shown as an empty box, meaning not set. */
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  /** Outlines both buttons, for a value that matters less than others on the screen. */
  quiet?: boolean;
  /** Draws attention to the empty box. */
  highlight?: boolean;
};

export function Stepper({
  label,
  lessLabel,
  moreLabel,
  value,
  min,
  max,
  onChange,
  quiet = false,
  highlight = false,
}: StepperProps) {
  // A button that reaches its limit is about to be disabled, which would drop keyboard focus, so the other one takes it.
  const less = useRef<HTMLButtonElement>(null);
  const more = useRef<HTMLButtonElement>(null);

  return (
    <div
      role="group"
      aria-label={label}
      className="flex items-center justify-between gap-2 max-[374px]:gap-1"
    >
      <Button
        ref={less}
        type="button"
        size="icon"
        variant="outline"
        aria-label={lessLabel}
        disabled={value <= min}
        onClick={() => {
          onChange(value - 1);
          if (value - 1 <= min) more.current?.focus();
        }}
      >
        <Minus />
      </Button>
      <output className={cn("w-12 text-center font-bold tabular-nums", value < 10 ? "text-5xl" : "text-4xl")}>
        {value === 0 ? (
          <>
            <span
              aria-hidden
              className={cn(
                "border-input mx-auto block size-12 rounded-xl border-2 border-dashed",
                highlight && "border-destructive bg-destructive/15 border-4 border-solid",
              )}
            />
            <span className="sr-only">not set</span>
          </>
        ) : (
          value
        )}
      </output>
      <Button
        ref={more}
        type="button"
        size="icon"
        variant={quiet ? "outline" : "default"}
        aria-label={moreLabel}
        disabled={value >= max}
        onClick={() => {
          onChange(value + 1);
          if (value + 1 >= max) less.current?.focus();
        }}
      >
        <Plus />
      </Button>
    </div>
  );
}
