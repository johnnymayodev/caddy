import { ButtonLink } from "@/components/ButtonLink";
import { Screen } from "@/components/Screen";
import { currentHoleIndex } from "@/game/game";
import { useGame } from "@/game/GameProvider";

export function Home() {
  const { game } = useGame();
  const playing = game?.status === "playing";

  return (
    <Screen
      footer={
        <>
          {playing && <ResumeLink />}
          <ButtonLink
            to="/setup"
            variant={playing ? "outline" : "default"}
            size={playing ? "default" : "lg"}
          >
            New game
          </ButtonLink>
          {game?.status === "finished" && (
            <ButtonLink
              to="/results"
              variant="outline"
            >
              View results
            </ButtonLink>
          )}
        </>
      }
    >
      <div className="my-auto flex flex-col gap-4">
        <img
          src="/favicon.svg"
          alt=""
          className="size-28"
        />
        <h1 className="text-7xl font-extrabold tracking-tight">caddy</h1>
        <p className="text-3xl font-bold text-balance">Mini golf, minus the tiny pencil.</p>
      </div>
    </Screen>
  );
}

function ResumeLink() {
  const { game } = useGame();
  if (!game) return null;
  const current = currentHoleIndex(game);

  return (
    <ButtonLink
      to="/play"
      size="lg"
      className="flex-col gap-0 leading-tight"
    >
      Resume
      <span className="text-lg leading-tight">
        {current === null ? "All holes scored" : `Hole ${current + 1} of ${game.holes.length}`}
      </span>
    </ButtonLink>
  );
}
