import { Check, Share } from "lucide-react";
import { formatPlace, formatVsPar, holesPlayedLabel, resultHeadline, shareText, standings } from "@/game/game";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ButtonLink";
import type { Game } from "@/game/types";
import { Screen } from "@/components/Screen";
import type { ShareOutcome } from "@/game/share";
import { cn } from "cn";
import { playerFill } from "@/game/playerColors";
import { shareOrCopy } from "@/game/share";
import { useGame } from "@/game/GameProvider";

export function Results() {
  const { game } = useGame();
  if (!game) return null;
  const competing = game.players.length > 1;

  return (
    <Screen
      footer={
        <>
          <div className="grid grid-cols-2 gap-3">
            <ShareButton game={game} />
            <ButtonLink
              to="/play"
              variant="outline"
              className="px-2"
            >
              Scorecard
            </ButtonLink>
          </div>
          <ButtonLink
            to="/setup"
            size="lg"
          >
            New game
          </ButtonLink>
        </>
      }
    >
      <div className="flex flex-col gap-2 pt-4 text-center">
        <h1 className="text-5xl font-extrabold tracking-tight text-balance wrap-anywhere">{resultHeadline(game)}</h1>
        <p className="text-2xl font-semibold">{holesPlayedLabel(game)}</p>
      </div>

      <ol className="flex flex-col gap-3">
        {standings(game).map(({ player, place, total, vsPar }) => {
          const won = competing && place === 1;
          return (
            <li
              key={player.id}
              className={cn(
                "flex items-center gap-3 rounded-2xl px-4 py-2 max-[374px]:gap-2 max-[374px]:px-3",
                won ? "min-h-24" : "min-h-18",
              )}
              style={playerFill(player.color)}
            >
              {competing && (
                <span className={cn("w-12 shrink-0 font-extrabold", won ? "text-3xl" : "text-xl")}>{formatPlace(place)}</span>
              )}
              <span className="min-w-0 flex-1">
                <span className={cn("block truncate font-bold", won ? "text-2xl max-[374px]:text-xl" : "text-xl")}>
                  {player.name}
                </span>
                {vsPar !== null && (
                  <span className="block text-lg leading-6 font-semibold whitespace-nowrap">
                    {vsPar === 0 ? "Even par" : `${formatVsPar(vsPar)} vs par`}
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
    </Screen>
  );
}

function ShareButton({ game }: { game: Game }) {
  const [outcome, setOutcome] = useState<ShareOutcome | null>(null);
  const copied = outcome === "copied";

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setOutcome(null), 2500);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <>
      <p
        role="status"
        className={outcome === "failed" ? "col-span-2 text-center text-lg font-semibold" : "sr-only"}
      >
        {copied && "Results copied"}
        {outcome === "failed" && "Sharing isn't working. Take a screenshot instead!"}
      </p>
      <Button
        variant="outline"
        className="px-2"
        onClick={() => void shareOrCopy(shareText(game)).then(setOutcome)}
      >
        {copied ? <Check /> : <Share />}
        {copied ? "Copied!" : "Share"}
      </Button>
    </>
  );
}
