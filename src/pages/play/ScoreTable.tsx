import {
  currentHoleIndex,
  formatVsPar,
  holeWinnerIds,
  missingParIndex,
  playerTotal,
  playerVsPar,
  scoredHoleCount,
  standings,
} from "@/game/game";
import { useEffect, useRef } from "react";
import type { Game } from "@/game/types";
import { Pencil } from "lucide-react";
import { cn } from "cn";
import { playerFill } from "@/game/playerColors";

type ScoreTableProps = {
  game: Game;
  onOpenHole: (index: number) => void;
};

/** Rough width of a name's longest word, in ems of bold text. Capitals, "m" and "w" are wide. */
function nameWidth(name: string): number {
  const words = name
    .split(/\s+/)
    .map((word) => [...word].reduce((sum, letter) => sum + (/[a-ln-vx-z0-9]/.test(letter) ? 0.55 : 0.8), 0));
  return Math.max(...words);
}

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
  const widestName = Math.max(...players.map(({ name }) => nameWidth(name)));
  const vsPar = players.map(({ id }) => playerVsPar(game, id));
  const missingPar = missingParIndex(game);

  useEffect(() => {
    const showCurrent = () => void currentRow.current?.scrollIntoView({ block: "center" });
    showCurrent();
    const rotation = matchMedia("(orientation: landscape)");
    rotation.addEventListener("change", showCurrent);
    return () => rotation.removeEventListener("change", showCurrent);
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
              // A set height lets every name fill the row, so short names match wrapped ones.
              className="h-px border-b-2 px-0.5 pb-2"
            >
              <span
                className="@container flex h-full items-center justify-center rounded-lg px-0.5 py-1.5 font-bold tracking-tight wrap-anywhere hyphens-auto"
                style={playerFill(player.color)}
              >
                <span
                  className={cn("leading-[1.2]", players.length > 4 && "max-[400px]:line-clamp-2 max-[400px]:hyphens-none")}
                  // As large as the column allows, and the same for everyone.
                  style={{ fontSize: `clamp(${players.length > 4 ? 14 : 16}px, ${100 / widestName}cqi, 20px)` }}
                >
                  {player.name}
                </span>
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
              <span className="flex items-center gap-0.5 text-xl leading-6 font-bold">
                {index + 1}
                {hole.strokes && <Pencil className="size-4" />}
              </span>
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
                const unsaved = isCurrent ? game.draft?.strokes[player.id] : undefined;
                return (
                  <td
                    key={player.id}
                    className="h-14 border-b p-0.5"
                  >
                    <span
                      className={cn(
                        "flex h-full items-center justify-center rounded-lg",
                        won ? "font-extrabold" : "font-medium",
                        unsaved !== undefined && "text-muted-foreground italic",
                      )}
                      style={won ? playerFill(player.color) : undefined}
                    >
                      {hole.strokes?.[player.id] ?? unsaved ?? "–"}
                      {won && <span className="sr-only"> best</span>}
                      {unsaved !== undefined && <span className="sr-only"> not saved</span>}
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
          "bg-background short:static sticky bottom-0 z-10",
          // Keeps three-digit totals inside their column when five or six players share a narrow phone.
          players.length > 4 && "max-[400px]:text-xl max-[374px]:text-lg",
        )}
      >
        <tr>
          <th
            scope="row"
            // Sticky cells, because Safari has had trouble with sticky rows.
            className="bg-background short:sticky short:bottom-0 short:z-10 border-t-2 text-base"
          >
            Total
          </th>
          {players.map((player) => (
            <td
              key={player.id}
              className="bg-background short:sticky short:bottom-0 short:z-10 short:h-11 h-14 border-t-2 p-0.5"
            >
              <span
                className="flex h-full items-center justify-center rounded-lg font-extrabold tracking-tight"
                style={leaders.includes(player.id) ? playerFill(player.color) : undefined}
              >
                {playerTotal(game, player.id)}
                {leaders.includes(player.id) && <span className="sr-only"> leading</span>}
              </span>
            </td>
          ))}
        </tr>
        {missingPar !== null && (
          <tr>
            <th
              scope="row"
              className="text-base whitespace-nowrap"
            >
              vs par
            </th>
            <td
              colSpan={players.length}
              className="h-11 p-0.5"
            >
              <button
                type="button"
                className="focus-visible:ring-ring inline-flex h-full w-full cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-lg text-lg font-bold underline underline-offset-4 outline-none focus-visible:ring-3"
                onClick={() => onOpenHole(missingPar)}
              >
                Add par to hole {missingPar + 1}
                <Pencil className="size-4 shrink-0" />
              </button>
            </td>
          </tr>
        )}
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
                className={cn(
                  "h-10 font-bold tracking-tight",
                  players.length > 4 && "text-lg max-[374px]:text-[15px] max-[374px]:tracking-tighter",
                )}
              >
                {value !== null && formatVsPar(value)}
              </td>
            ))}
          </tr>
        )}
      </tfoot>
    </table>
  );
}
