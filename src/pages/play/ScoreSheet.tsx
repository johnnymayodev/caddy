import type { Draft, Hole, Player } from "@/game/types";
import { Drawer, DrawerClose, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { MAX_PAR, MAX_STROKES, completeStrokes, currentHoleIndex } from "@/game/game";
import { useBeforeUnload, useBlocker } from "react-router";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Stepper } from "@/components/Stepper";
import { X } from "lucide-react";
import { cn } from "cn";
import { playerFill } from "@/game/playerColors";
import { useGame } from "@/game/GameProvider";

type ScoreSheetProps = {
  holeIndex: number;
  open: boolean;
  /** Returns false when it was ignored as part of a double tap. */
  onClose: () => boolean;
  /** Called when the player goes back to editing instead of closing. */
  onKeepOpen: () => void;
};

export function ScoreSheet({ holeIndex, open, onClose, onKeepOpen }: ScoreSheetProps) {
  return (
    <Drawer
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DrawerContent className="short:max-w-3xl short:data-[swipe-axis=y]:[--drawer-content-max-height:100dvh] mx-auto max-w-md max-[374px]:data-[swipe-axis=y]:[--drawer-content-max-height:calc(100dvh-4rem)]">
        <SheetBody
          holeIndex={holeIndex}
          open={open}
          onClose={onClose}
          onKeepOpen={onKeepOpen}
        />
      </DrawerContent>
    </Drawer>
  );
}

/** Whether the draft changes a hole that is already scored. */
function isEdited(hole: Hole, draft: Draft): boolean {
  const { par, strokes } = hole;
  return strokes !== null && (par !== draft.par || Object.keys(strokes).some((id) => strokes[id] !== draft.strokes[id]));
}

function SheetBody({ holeIndex, open, onClose, onKeepOpen }: ScoreSheetProps) {
  const { game, dispatch } = useGame();
  const [draft, setDraft] = useState<Draft>(() => {
    const hole = game?.holes[holeIndex];
    if (hole?.strokes) return { par: hole.par, strokes: hole.strokes };
    return game?.draft ?? { par: null, strokes: {} };
  });
  const [highlighted, setHighlighted] = useState<Player["id"] | null>(null);
  const rows = useRef(new Map<Player["id"], HTMLDivElement>());

  // Scores for the current hole are kept as a draft, but closing an edit of an earlier hole would lose it.
  const hole = game?.holes[holeIndex];
  const edited = open && hole !== undefined && isEdited(hole, draft);
  const blocker = useBlocker(edited);
  useBeforeUnload((event) => {
    if (edited) event.preventDefault();
  });
  if (!game) return null;

  const strokes = completeStrokes(game.players, draft);
  const missing = game.players.find(({ id }) => draft.strokes[id] === undefined);

  function change(next: Draft) {
    setDraft(next);
    if (game && holeIndex === currentHoleIndex(game)) dispatch({ type: "saveDraft", draft: next });
  }

  function changeStrokes(id: Player["id"], count: number) {
    const next = { ...draft.strokes };
    if (id === highlighted) setHighlighted(null);
    if (count === 0) delete next[id];
    else next[id] = count;
    change({ ...draft, strokes: next });
  }

  function save() {
    if (strokes) {
      if (onClose()) dispatch({ type: "saveHole", index: holeIndex, par: draft.par, strokes });
    } else if (missing) {
      setHighlighted(missing.id);
      const row = rows.current.get(missing.id);
      row?.scrollIntoView({ block: "center" });
      // The add button names the player, so screen readers say who is next.
      row?.querySelector<HTMLButtonElement>("button:last-of-type")?.focus({ preventScroll: true });
    }
  }

  return (
    <>
      <DrawerHeader className="short:py-2 relative">
        <DrawerTitle>Hole {holeIndex + 1}</DrawerTitle>
        <DrawerClose
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Close"
              className="short:top-0.5 absolute top-2.5 right-3"
            />
          }
        >
          <X />
        </DrawerClose>
      </DrawerHeader>

      <div className="sm:short:grid sm:short:grid-cols-2 sm:short:gap-x-8 short:py-1 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        {game.players.map((player) => (
          <div
            key={player.id}
            ref={(row) => {
              if (row) rows.current.set(player.id, row);
              return () => void rows.current.delete(player.id);
            }}
            className="flex items-center gap-2 max-[374px]:gap-1.5"
          >
            <p
              className="min-w-0 flex-1 rounded-lg px-3 py-2 text-center text-xl leading-6 font-bold wrap-anywhere hyphens-auto max-[374px]:px-0.5 max-[374px]:text-base max-[374px]:leading-5 max-[374px]:tracking-tight"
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
              highlight={highlighted === player.id}
            />
          </div>
        ))}
        <div className="flex items-center gap-2 max-[374px]:gap-1.5">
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
      </div>

      <DrawerFooter className="short:py-2">
        <Button
          size="lg"
          className="px-4"
          variant={strokes ? "default" : "outline"}
          onClick={save}
        >
          <span className={cn("truncate", missing && "max-[374px]:text-xl")}>
            {missing ? `Score ${missing.name}` : `Save hole ${holeIndex + 1}`}
          </span>
        </Button>
      </DrawerFooter>

      <ConfirmDialog
        open={blocker.state === "blocked"}
        onOpenChange={() => {
          blocker.reset?.();
          onKeepOpen();
        }}
        title="Discard your changes?"
        description={`Hole ${holeIndex + 1} will keep its old scores.`}
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        onConfirm={() => blocker.proceed?.()}
      />
    </>
  );
}
