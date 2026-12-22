import { currentHoleIndex, scoredHoleCount } from "@/game/game";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ButtonLink";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { ScoreSheet } from "@/pages/play/ScoreSheet";
import { ScoreTable } from "@/pages/play/ScoreTable";
import { Screen } from "@/components/Screen";
import { useGame } from "@/game/GameProvider";
import { useNavigate } from "react-router";
import { useState } from "react";

export function Play() {
  const { game, dispatch } = useGame();
  const navigate = useNavigate();
  // `opened` counts openings, so each one starts from the saved scores even if the last is still sliding away.
  const [sheet, setSheet] = useState({ holeIndex: 0, open: false, opened: 0 });
  const [confirmingEnd, setConfirmingEnd] = useState(false);
  if (!game) return null;

  const playing = game.status === "playing";
  const current = currentHoleIndex(game);
  const scored = scoredHoleCount(game);

  const openHole = (holeIndex: number) => setSheet(({ opened }) => ({ holeIndex, open: true, opened: opened + 1 }));

  // With nothing scored this discards the game, and RequireGame goes Home.
  function end() {
    dispatch({ type: "end" });
    if (scored > 0) void navigate("/results");
  }

  return (
    <Screen
      mainClassName="px-1 py-0"
      header={
        <>
          <h1 className="text-4xl font-bold">Scorecard</h1>
          {playing && current !== null && (
            <Button
              variant="outline"
              size="sm"
              aria-label="End game"
              onClick={() => setConfirmingEnd(true)}
            >
              End
            </Button>
          )}
        </>
      }
      footer={
        playing ? (
          <Button
            size="lg"
            onClick={current === null ? end : () => openHole(current)}
          >
            {current === null ? "See results" : `Score hole ${current + 1}`}
          </Button>
        ) : (
          <>
            <ButtonLink
              to="/results"
              size="lg"
            >
              See results
            </ButtonLink>
            {current !== null && (
              <Button
                variant="outline"
                onClick={() => dispatch({ type: "resume" })}
              >
                Resume round
              </Button>
            )}
          </>
        )
      }
    >
      <ScoreTable
        game={game}
        onOpenHole={openHole}
      />
      <ScoreSheet
        key={sheet.opened}
        holeIndex={sheet.holeIndex}
        open={sheet.open}
        onOpenChange={(open) => setSheet((value) => ({ ...value, open }))}
      />
      <ConfirmDialog
        open={confirmingEnd}
        onOpenChange={setConfirmingEnd}
        title="End this game?"
        description={
          scored === 0
            ? "No holes are scored yet, so this game will be deleted."
            : `You have played ${scored} of ${game.holes.length} holes.`
        }
        confirmLabel="End game"
        cancelLabel="Keep playing"
        onConfirm={end}
      />
    </Screen>
  );
}
