import { Navigate, Outlet } from "react-router";
import { useGame } from "@/game/GameProvider";

/** Shows its child routes only when there is a saved game, or a finished one with `finished`. */
export function RequireGame({ finished = false }: { finished?: boolean }) {
  const { game } = useGame();

  if (!game)
    return (
      <Navigate
        to="/"
        replace
      />
    );
  if (finished && game.status !== "finished")
    return (
      <Navigate
        to="/play"
        replace
      />
    );
  return <Outlet />;
}
