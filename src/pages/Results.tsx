import { Check, Share } from "lucide-react";
import { formatPlace, formatVsPar, holesPlayedLabel, isUnfinished, resultHeadline, shareText, standings } from "@/game/game";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ButtonLink";
import { PageHeading } from "@/components/PageHeading";
import { Screen } from "@/components/Screen";
import type { ShareOutcome } from "@/game/share";
import { cn } from "cn";
import { playerFill } from "@/game/playerColors";
import { shareOrCopy } from "@/game/share";
import { useGame } from "@/game/GameProvider";

export function Results() {
  const { game, dispatch } = useGame();
  const [shareOutcome, setShareOutcome] = useState<ShareOutcome | null>(null);
  const shareStatus = useRef<HTMLParagraphElement>(null);
  const copied = shareOutcome === "copied";

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setShareOutcome(null), 2500);
    return () => clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    if (shareOutcome === "failed") shareStatus.current?.scrollIntoView({ block: "nearest" });
  }, [shareOutcome]);

  if (!game) return null;
  const competing = game.players.length > 1;
  // Four or more players need shorter cards to fit on one screen.
  const crowded = game.players.length > 3;
  const unfinished = isUnfinished(game);

  return (
    <Screen
      mainClassName={cn(crowded && "gap-4")}
      footer={
        <>
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              className="gap-2 px-2"
              onClick={() => void shareOrCopy(shareText(game)).then(setShareOutcome)}
            >
              {copied ? <Check /> : <Share />}
              {copied ? "Copied!" : "Share"}
            </Button>
            {unfinished ? (
              <ButtonLink
                to="/setup"
                replace
                variant="outline"
                className="px-2"
              >
                New game
              </ButtonLink>
            ) : (
              <ButtonLink
                to="/play"
                state={{ fromResults: true }}
                variant="outline"
                className="px-2"
              >
                Scorecard
              </ButtonLink>
            )}
          </div>
          {unfinished ? (
            <ButtonLink
              to="/play"
              replace
              size="lg"
              onClick={() => dispatch({ type: "resume" })}
            >
              Resume round
            </ButtonLink>
          ) : (
            <ButtonLink
              to="/setup"
              // Otherwise Back from the new game would land on results that no longer exist.
              replace
              size="lg"
            >
              New game
            </ButtonLink>
          )}
        </>
      }
    >
      <div className={cn("short:gap-0 short:pt-0 flex flex-col text-center", crowded ? "gap-1" : "gap-2 pt-4")}>
        <PageHeading
          title="Results"
          className={cn(
            "short:text-4xl font-extrabold tracking-tight text-balance wrap-anywhere max-[374px]:text-4xl",
            crowded ? "text-4xl" : "text-5xl",
          )}
        >
          {resultHeadline(game)}
        </PageHeading>
        <p className="text-2xl font-semibold">{holesPlayedLabel(game)}</p>
      </div>

      <ol
        className={cn(
          "flex flex-col max-[374px]:gap-2",
          competing && "sm:short:grid sm:short:grid-cols-2",
          crowded ? "gap-2" : "gap-3",
        )}
      >
        {standings(game).map(({ player, place, total, vsPar }) => {
          const won = competing && place === 1;
          return (
            <li
              key={player.id}
              className={cn(
                "flex items-center gap-3 rounded-2xl px-4 py-2 max-[374px]:gap-2 max-[374px]:px-3",
                crowded ? (won ? "min-h-18 py-1" : "min-h-12 py-1") : won ? "min-h-24" : "min-h-18",
              )}
              style={playerFill(player.color)}
            >
              {competing && (
                <span className={cn("w-12 shrink-0 font-extrabold", won ? "text-3xl" : "text-xl")}>{formatPlace(place)}</span>
              )}
              <span className={cn("min-w-0 flex-1", crowded && !won && "flex items-center justify-between gap-2")}>
                <span
                  className={cn(
                    "block leading-7 font-bold wrap-anywhere",
                    won ? "text-2xl max-[374px]:text-xl" : "text-xl",
                    crowded && !won && "max-[374px]:text-lg",
                  )}
                >
                  {player.name}
                </span>
                {vsPar !== null && (
                  <span
                    className={cn(
                      "block text-lg leading-6 font-semibold whitespace-nowrap",
                      crowded && !won && "max-[374px]:sr-only",
                    )}
                  >
                    {formatVsPar(vsPar)}
                    <span className={cn(crowded && !won && "sr-only")}>{vsPar === 0 ? " par" : " vs par"}</span>
                  </span>
                )}
              </span>
              <span className={cn("shrink-0 font-extrabold tabular-nums", won ? "text-5xl max-[374px]:text-4xl" : "text-3xl")}>
                {total}
                <span className="sr-only"> strokes</span>
              </span>
            </li>
          );
        })}
      </ol>
      <p
        ref={shareStatus}
        role="status"
        className={shareOutcome === "failed" ? "text-center text-lg font-semibold" : "sr-only"}
      >
        {copied && "Results copied"}
        {shareOutcome === "failed" && "Sharing isn't working. Take a screenshot instead!"}
      </p>
    </Screen>
  );
}
