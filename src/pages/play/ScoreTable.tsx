import {
  currentHoleIndex,
  formatVsPar,
  holeWinnerIds,
  playerTotal,
  playerVsPar,
  scoredHoleCount,
  standings,
} from "@/game/game";
import { useEffect, useRef } from "react";
import type { Game } from "@/game/types";
import { cn } from "cn";
import { playerFill } from "@/game/playerColors";

type ScoreTableProps = {
  game: Game;
  onOpenHole: (index: number) => void;
};

export function ScoreTable({ game, onOpenHole }: ScoreTableProps) {
  const { players, holes } = game;
  const current = game.status === "playing" ? currentHoleIndex(game) : null;
  const currentRow = useRef<HTMLTableRowElement>(null);

  // Alone, every score would count as the best one, so nothing is highlighted.
  const competing = players.length > 1;
  const leaders =
    competing && scoredHoleCount(game) > 0
      ? standings(game)
          .filter(({ place }) => place === 1)
          .map(({ player }) => player.id)
      : [];
  const vsPar = players.map(({ id }) => playerVsPar(game, id));

  useEffect(() => {
    // Braces matter: newer browsers return a promise here, which React would treat as a cleanup function.
    void currentRow.current?.scrollIntoView({ block: "center" });
  }, [current]);

  return (
    <table className="w-full table-fixed border-separate border-spacing-0 text-center text-2xl tabular-nums">
      <thead className="bg-background sticky top-0 z-10">
        <tr>
          <th
            scope="col"
            className="w-12 border-b-2 pb-2 text-base"
          >
            Hole
          </th>
          {players.map((player) => (
            <th
              key={player.id}
              scope="col"
              className="border-b-2 px-0.5 pb-2"
            >
              <span
                className="block overflow-hidden rounded-lg px-0.5 py-1.5 text-base font-bold whitespace-nowrap"
                style={playerFill(player.color)}
              >
                {player.name}
              </span>
            </th>
          ))}
        </tr>
      </thead>

      <tbody>
        {holes.map((hole, index) => {
          const isCurrent = index === current;
          const canOpen = isCurrent || hole.strokes !== null;
          const winners = competing ? holeWinnerIds(hole) : [];
          const label = (
            <>
              <span className="text-xl leading-6 font-bold">{index + 1}</span>
              {hole.par !== null && <span className="text-base leading-5 font-semibold">Par {hole.par}</span>}
            </>
          );
          return (
            <tr
              key={index}
              ref={isCurrent ? currentRow : undefined}
              aria-current={isCurrent || undefined}
              className={cn(canOpen && "cursor-pointer touch-manipulation", isCurrent && "bg-secondary")}
              // The hole's button bubbles up to here, so the whole row works for touch and the button for keyboards.
              onClick={canOpen ? () => onOpenHole(index) : undefined}
            >
              <th
                scope="row"
                className="h-14 border-b p-0"
              >
                {canOpen ? (
                  <button
                    type="button"
                    aria-label={`${isCurrent ? "Score" : "Edit"} hole ${index + 1}${hole.par === null ? "" : `, par ${hole.par}`}`}
                    className={cn(
                      "focus-visible:ring-ring flex h-14 w-full flex-col items-center justify-center rounded-lg whitespace-nowrap outline-none focus-visible:ring-3 focus-visible:ring-inset",
                      isCurrent && "bg-primary text-primary-foreground",
                    )}
                  >
                    {label}
                  </button>
                ) : (
                  <span className="flex flex-col items-center">{label}</span>
                )}
              </th>
              {players.map((player) => {
                const won = winners.includes(player.id);
                return (
                  <td
                    key={player.id}
                    className="h-14 border-b p-0.5"
                  >
                    <span
                      className={cn(
                        "flex h-full items-center justify-center rounded-lg",
                        won ? "font-extrabold" : "font-medium",
                      )}
                      style={won ? playerFill(player.color) : undefined}
                    >
                      {hole.strokes?.[player.id] ?? "–"}
                    </span>
                  </td>
                );
              })}
            </tr>
          );
        })}
      </tbody>

      <tfoot
        className={cn(
          "bg-background sticky bottom-0 z-10",
          // Keeps three-digit totals inside their column when five or six players share a narrow phone.
          players.length > 4 && "max-[374px]:text-lg",
        )}
      >
        <tr>
          <th
            scope="row"
            className="border-t-2 text-base"
          >
            Total
          </th>
          {players.map((player) => (
            <td
              key={player.id}
              className="h-14 border-t-2 p-0.5"
            >
              <span
                className="flex h-full items-center justify-center rounded-lg font-extrabold tracking-tight"
                style={leaders.includes(player.id) ? playerFill(player.color) : undefined}
              >
                {playerTotal(game, player.id)}
              </span>
            </td>
          ))}
        </tr>
        {vsPar.some((value) => value !== null) && (
          <tr>
            <th
              scope="row"
              className="text-base whitespace-nowrap"
            >
              vs par
            </th>
            {vsPar.map((value, index) => (
              <td
                key={players[index].id}
                className="h-10 font-bold tracking-tight"
              >
                {value === null ? "–" : formatVsPar(value)}
              </td>
            ))}
          </tr>
        )}
      </tfoot>
    </table>
  );
}
