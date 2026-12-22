import { currentHoleIndex, isUnfinished } from "@/game/game";
import { ButtonLink } from "@/components/ButtonLink";
import type { Game } from "@/game/types";
import { PageHeading } from "@/components/PageHeading";
import { Screen } from "@/components/Screen";
import { cn } from "cn";
import { useGame } from "@/game/GameProvider";

export function Home() {
  const { game, dispatch } = useGame();
  const unfinished = game !== null && isUnfinished(game);
  const finished = game?.status === "finished";

  return (
    <Screen
      footer={
        <>
          {unfinished && (
            <ResumeLink
              game={game}
              onClick={() => dispatch({ type: "resume" })}
            />
          )}
          <div className={cn(unfinished && finished && "grid grid-cols-2 gap-3", !unfinished && "contents")}>
            <ButtonLink
              to="/setup"
              variant={unfinished ? "outline" : "default"}
              size={unfinished ? "default" : "lg"}
              className={cn(unfinished && "w-full px-2")}
            >
              New game
            </ButtonLink>
            {finished && (
              <ButtonLink
                to="/results"
                variant="outline"
                className="px-2"
              >
                Results
              </ButtonLink>
            )}
          </div>
        </>
      }
    >
      <div className="short:gap-2 my-auto flex flex-col gap-4">
        <img
          src="/favicon.svg"
          alt=""
          className="short:size-16 size-28"
        />
        <PageHeading className="short:text-5xl text-7xl font-extrabold tracking-tight">caddy</PageHeading>
        <p className="text-3xl font-bold text-balance">Mini golf, minus the tiny pencil.</p>
      </div>
    </Screen>
  );
}

function ResumeLink({ game, onClick }: { game: Game; onClick: () => void }) {
  const current = currentHoleIndex(game);

  return (
    <ButtonLink
      to="/play"
      size="lg"
      onClick={onClick}
      className="short:text-xl short:leading-tight flex-col gap-0 leading-tight"
    >
      Resume
      <span className="short:text-base short:leading-tight text-lg leading-tight">
        {current === null ? "All holes scored" : `Hole ${current + 1} of ${game.holes.length}`}
      </span>
    </ButtonLink>
  );
}
