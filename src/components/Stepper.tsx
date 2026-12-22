import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "cn";

type StepperProps = {
  label: string;
  lessLabel: string;
  moreLabel: string;
  /** Zero is shown as a dash, meaning not set. */
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  /** Outlines both buttons, for a value that matters less than others on the screen. */
  quiet?: boolean;
};

export function Stepper({ label, lessLabel, moreLabel, value, min, max, onChange, quiet = false }: StepperProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex items-center justify-between gap-2"
    >
      <Button
        type="button"
        size="icon"
        variant="outline"
        aria-label={lessLabel}
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        <Minus />
      </Button>
      <output className={cn("w-12 text-center font-bold tabular-nums", value < 10 ? "text-5xl" : "text-4xl")}>
        {value === 0 ? (
          <>
            <span aria-hidden>–</span>
            <span className="sr-only">not set</span>
          </>
        ) : (
          value
        )}
      </output>
      <Button
        type="button"
        size="icon"
        variant={quiet ? "outline" : "default"}
        aria-label={moreLabel}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus />
      </Button>
    </div>
  );
}
