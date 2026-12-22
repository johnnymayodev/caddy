import { Check, Palette } from "lucide-react";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { PLAYER_COLORS } from "@/game/playerColors";
import type { PlayerColor } from "@/game/playerColors";
import { useState } from "react";

const fill = (color: PlayerColor) => ({
  backgroundColor: `var(--player-${color})`,
  color: "var(--player-foreground)",
});

type ColorPickerProps = {
  label: string;
  color: PlayerColor;
  /** Colors that other players have. */
  taken: PlayerColor[];
  onChange: (color: PlayerColor) => void;
};

export function ColorPicker({ label, color, taken, onChange }: ColorPickerProps) {
  const [open, setOpen] = useState(false);

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
    >
      <PopoverTrigger
        render={
          <Button
            type="button"
            size="icon"
            style={fill(color)}
            aria-label={`${label}: ${color}`}
          />
        }
      >
        <Palette />
      </PopoverTrigger>
      <PopoverContent align="start">
        <PopoverTitle>Pick a color</PopoverTitle>
        <div className="grid grid-cols-2 gap-3">
          {PLAYER_COLORS.map((option) => (
            <Button
              key={option}
              type="button"
              className="gap-1 px-2 text-lg capitalize"
              style={fill(option)}
              aria-pressed={option === color}
              disabled={taken.includes(option)}
              onClick={() => {
                onChange(option);
                setOpen(false);
              }}
            >
              {option === color && <Check />}
              {option}
            </Button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
