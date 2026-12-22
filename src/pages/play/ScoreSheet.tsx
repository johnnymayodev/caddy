import type { Draft, Player } from "@/game/types";
import { Drawer, DrawerClose, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { MAX_PAR, MAX_STROKES, completeStrokes, currentHoleIndex } from "@/game/game";
import { Button } from "@/components/ui/button";
import { Stepper } from "@/components/Stepper";
import { X } from "lucide-react";
import { playerFill } from "@/game/playerColors";
import { useGame } from "@/game/GameProvider";
import { useState } from "react";

type ScoreSheetProps = {
  holeIndex: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ScoreSheet({ holeIndex, open, onOpenChange }: ScoreSheetProps) {
  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
    >
      <DrawerContent className="mx-auto max-w-md">
        <SheetBody
          holeIndex={holeIndex}
          onSaved={() => onOpenChange(false)}
        />
      </DrawerContent>
    </Drawer>
  );
}

function SheetBody({ holeIndex, onSaved }: { holeIndex: number; onSaved: () => void }) {
  const { game, dispatch } = useGame();
  const [draft, setDraft] = useState<Draft>(() => {
    const hole = game?.holes[holeIndex];
    if (hole?.strokes) return { par: hole.par, strokes: hole.strokes };
    return game?.draft ?? { par: null, strokes: {} };
  });
  if (!game) return null;

  const strokes = completeStrokes(game.players, draft);

  // Only the current hole is kept while unsaved. Closing an edit of an earlier hole drops the changes.
  function change(next: Draft) {
    setDraft(next);
    if (game && holeIndex === currentHoleIndex(game)) dispatch({ type: "saveDraft", draft: next });
  }

  function changeStrokes(id: Player["id"], count: number) {
    const next = { ...draft.strokes };
    if (count === 0) delete next[id];
    else next[id] = count;
    change({ ...draft, strokes: next });
  }

  return (
    <>
      <DrawerHeader className="relative">
        <DrawerTitle>Hole {holeIndex + 1}</DrawerTitle>
        <DrawerClose
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Close"
              className="absolute top-2.5 right-3"
            />
          }
        >
          <X />
        </DrawerClose>
      </DrawerHeader>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        <div className="flex items-center gap-2">
          <p className="min-w-0 flex-1 text-xl leading-6 font-bold">
            Par <span className="text-muted-foreground block text-lg leading-6 font-medium">optional</span>
          </p>
          <Stepper
            label="Par"
            lessLabel="Lower par"
            moreLabel="Raise par"
            value={draft.par ?? 0}
            min={0}
            max={MAX_PAR}
            onChange={(par) => change({ ...draft, par: par || null })}
            quiet
          />
        </div>
        {game.players.map((player) => (
          <div
            key={player.id}
            className="flex items-center gap-2"
          >
            <p
              className="min-w-0 flex-1 truncate rounded-full px-3 py-2 text-center text-xl font-bold"
              style={playerFill(player.color)}
            >
              {player.name}
            </p>
            <Stepper
              label={`${player.name}'s strokes`}
              lessLabel={`Remove stroke for ${player.name}`}
              moreLabel={`Add stroke for ${player.name}`}
              value={draft.strokes[player.id] ?? 0}
              min={0}
              max={MAX_STROKES}
              onChange={(count) => changeStrokes(player.id, count)}
            />
          </div>
        ))}
      </div>

      <DrawerFooter>
        <Button
          size="lg"
          disabled={!strokes}
          onClick={() => {
            if (!strokes) return;
            dispatch({ type: "saveHole", index: holeIndex, par: draft.par, strokes });
            onSaved();
          }}
        >
          Save hole {holeIndex + 1}
        </Button>
      </DrawerFooter>
    </>
  );
}
