import { currentHoleIndex, hasDraftStrokes, scoredHoleCount } from "@/game/game";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ButtonLink";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import type { Game } from "@/game/types";
import { PageHeading } from "@/components/PageHeading";
import { ScoreSheet } from "@/pages/play/ScoreSheet";
import { ScoreTable } from "@/pages/play/ScoreTable";
import { Screen } from "@/components/Screen";
import { useGame } from "@/game/GameProvider";

/** The hole whose sheet is open, or null. History can outlive a game, so the hole is checked against this one. */
function holeIndexFrom(state: unknown, game: Game): number | null {
  if (typeof state !== "object" || state === null || !("holeIndex" in state)) return null;
  const { holeIndex } = state;
  const last = currentHoleIndex(game) ?? game.holes.length - 1;
  return typeof holeIndex === "number" && holeIndex >= 0 && holeIndex <= last ? holeIndex : null;
}

/** Whether the scorecard was opened from Results, which is then one step back in history. */
const isFromResults = (state: unknown) => typeof state === "object" && state !== null && "fromResults" in state;

/** Two taps closer together than this are one eager tap. */
const DOUBLE_TAP_MS = 400;

export function Play() {
  const { game, dispatch } = useGame();
  const navigate = useNavigate();
  const location = useLocation();
  // The open sheet is a history entry, so the browser's Back button closes it instead of leaving the scorecard.
  const openHoleIndex = game && holeIndexFrom(location.state, game);
  // Remembers the last sheet while it slides away. A new key makes each opening start from the saved scores.
  const [sheet, setSheet] = useState({ holeIndex: 0, key: "" });
  if (openHoleIndex !== null && sheet.key !== location.key) setSheet({ holeIndex: openHoleIndex, key: location.key });
  // Opening and closing the sheet change the history, so a double tap must not do either twice, or one after the other.
  const moving = useRef(false);
  const movedAt = useRef(-DOUBLE_TAP_MS);
  useEffect(() => {
    moving.current = false;
  }, [location.key]);
  const [confirmingEnd, setConfirmingEnd] = useState(false);
  if (!game) return null;

  const playing = game.status === "playing";
  const current = currentHoleIndex(game);
  const scored = scoredHoleCount(game);
  const unsaved = current !== null && hasDraftStrokes(game);
  const endDescription = [
    unsaved && `Hole ${current + 1} is not saved, so it won't count.`,
    scored === 0
      ? "No holes are saved yet, so this game will be deleted."
      : `You have played ${scored} of ${game.holes.length} holes. You can resume it later.`,
  ]
    .filter(Boolean)
    .join(" ");

  function startMove(): boolean {
    const now = performance.now();
    if (moving.current || now - movedAt.current < DOUBLE_TAP_MS) return false;
    moving.current = true;
    movedAt.current = now;
    return true;
  }

  function openHole(holeIndex: number) {
    if (openHoleIndex === null && startMove()) void navigate("/play", { state: { holeIndex } });
  }

  function closeSheet(): boolean {
    if (!startMove()) return false;
    void navigate(-1);
    return true;
  }

  // With nothing scored this discards the game, and RequireGame goes Home.
  function end() {
    dispatch({ type: "end" });
    if (scored > 0) void navigate("/results", { replace: true });
  }

  return (
    <Screen
      mainClassName="px-1 py-0 short:py-0"
      header={
        <>
          <PageHeading
            title="Scorecard"
            className="text-4xl font-bold"
          >
            Scorecard
          </PageHeading>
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
            onClick={() => {
              if (current !== null) openHole(current);
              else if (startMove()) end();
            }}
          >
            {current === null ? "See results" : `${unsaved ? "Finish" : "Score"} hole ${current + 1}`}
          </Button>
        ) : (
          <>
            <ButtonLink
              to="/results"
              // Leaves one Results page in the history, so Back never lands on a game that has been replaced.
              replace
              size="lg"
              onClick={(event) => {
                if (!isFromResults(location.state)) return;
                event.preventDefault();
                if (startMove()) void navigate(-1);
              }}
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
        key={sheet.key}
        holeIndex={sheet.holeIndex}
        open={openHoleIndex !== null}
        onClose={closeSheet}
        onKeepOpen={() => {
          moving.current = false;
        }}
      />
      <ConfirmDialog
        open={confirmingEnd}
        onOpenChange={setConfirmingEnd}
        title="End this game?"
        description={endDescription}
        confirmLabel="End game"
        cancelLabel="Keep playing"
        onConfirm={end}
      />
    </Screen>
  );
}
