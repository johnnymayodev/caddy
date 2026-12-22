import { Check, Palette } from "lucide-react";
import { PLAYER_COLORS, playerFill } from "@/game/playerColors";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import type { PlayerColor } from "@/game/playerColors";
import { useState } from "react";

type ColorPickerProps = {
  label: string;
  color: PlayerColor;
  /** Names of the other players, by the color they have. Picking one of those colors swaps with that player. */
  holders: Partial<Record<PlayerColor, string>>;
  onChange: (color: PlayerColor) => void;
};

export function ColorPicker({ label, color, holders, onChange }: ColorPickerProps) {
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
            style={playerFill(color)}
            aria-label={`${label}: ${color}`}
          />
        }
      >
        <Palette />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="short:w-md"
      >
        <PopoverTitle>{Object.keys(holders).length > 0 ? "Pick or swap a color" : "Pick a color"}</PopoverTitle>
        <div className="short:grid-cols-3 grid grid-cols-2 gap-2">
          {PLAYER_COLORS.map((option) => (
            <Button
              key={option}
              type="button"
              className="gap-1 rounded-2xl px-1 text-lg capitalize"
              style={playerFill(option)}
              aria-pressed={option === color}
              aria-label={holders[option] && `${option}, swap with ${holders[option]}`}
              onClick={() => {
                onChange(option);
                setOpen(false);
              }}
            >
              {option === color && <Check />}
              {holders[option] ? (
                <span className="flex min-w-0 flex-col leading-tight">
                  {option}
                  <span className="truncate text-base font-medium normal-case">{holders[option]}</span>
                </span>
              ) : (
                option
              )}
            </Button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
