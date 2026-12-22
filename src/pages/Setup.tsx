import { ChevronLeft, Plus, X } from "lucide-react";
import { MAX_HOLES, MAX_NAME_LENGTH, MAX_PLAYERS, nameErrors, nextColor, pickColor } from "@/game/setup";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ColorPicker } from "@/pages/setup/ColorPicker";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Input } from "@/components/ui/input";
import type { KeyboardEvent } from "react";
import { PageHeading } from "@/components/PageHeading";
import type { PlayerColor } from "@/game/playerColors";
import { Screen } from "@/components/Screen";
import { Stepper } from "@/components/Stepper";
import { flushSync } from "react-dom";
import { isUnfinished } from "@/game/game";
import { useGame } from "@/game/GameProvider";
import { useNavigate } from "react-router";

/** `expected` means someone picked the color or typed a name here, so the row is not just left over. */
type PlayerRow = { key: number; name: string; color: PlayerColor; expected?: boolean };

export function Setup() {
  const { game, dispatch } = useGame();
  const navigate = useNavigate();
  // Starts from the last game, since the same people often play again.
  const [holeChoice, setHoleChoice] = useState(() => {
    const last = String(game?.holes.length ?? 18);
    return last === "9" || last === "18" ? last : "custom";
  });
  const [customHoles, setCustomHoles] = useState(game?.holes.length ?? 18);
  const [rows, setRows] = useState<PlayerRow[]>(
    () =>
      game?.players.map(({ name, color }, key) => ({ key, name, color, expected: true })) ?? [
        { key: 0, name: "", color: nextColor([]) },
      ],
  );
  const [showErrors, setShowErrors] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const inputs = useRef(new Map<number, HTMLInputElement>());
  const addButton = useRef<HTMLButtonElement>(null);

  const errors = nameErrors(
    rows.map(({ name }) => name),
    rows.map(({ expected }) => expected === true),
  );
  const full = rows.length >= MAX_PLAYERS;

  function updateRow(key: number, change: Partial<PlayerRow>) {
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...change } : row)));
  }

  // flushSync puts the new row on the page before it is focused, inside the tap, so phones open the keyboard.
  function addRow() {
    // A new row should not start with an error left from the last try.
    setShowErrors(false);
    const key = Math.max(...rows.map((row) => row.key)) + 1;
    const color = nextColor(rows.map((row) => row.color));
    flushSync(() => setRows([...rows, { key, name: "", color }]));
    inputs.current.get(key)?.focus();
  }

  function removeRow(key: number) {
    flushSync(() => setRows(rows.filter((row) => row.key !== key)));
    addButton.current?.focus();
  }

  function handleNameKey(event: KeyboardEvent<HTMLInputElement>, index: number) {
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
    event.preventDefault();
    const next = rows.at(index + 1);
    if (next) inputs.current.get(next.key)?.focus();
    else if (rows[index].name.trim() && !full) addRow();
    else event.currentTarget.blur();
  }

  function start() {
    dispatch({
      type: "start",
      players: rows.map(({ name, color }) => ({ name: name.trim(), color })).filter(({ name }) => name),
      holeCount: holeChoice === "custom" ? customHoles : Number(holeChoice),
    });
    void navigate("/play", { replace: true });
  }

  function handleStart() {
    const firstError = errors.findIndex((error) => error !== null);
    if (firstError !== -1) {
      setShowErrors(true);
      inputs.current.get(rows[firstError].key)?.focus();
    } else if (game) {
      // Also asks about finished games: fast taps from the last hole could otherwise wipe results nobody has read.
      setConfirming(true);
    } else {
      start();
    }
  }

  function goBack() {
    const idx: unknown = (window.history.state as { idx?: unknown } | null)?.idx;
    if (typeof idx === "number" && idx > 0) void navigate(-1);
    else void navigate("/", { replace: true });
  }

  return (
    <Screen
      footer={
        <Button
          size="lg"
          onClick={handleStart}
        >
          Start game
        </Button>
      }
    >
      <header className="-ml-3 flex items-center gap-1">
        <Button
          aria-label="Back"
          variant="ghost"
          size="icon"
          onClick={goBack}
        >
          <ChevronLeft className="size-10" />
        </Button>
        <PageHeading
          title="New game"
          className="text-4xl font-bold"
        >
          New game
        </PageHeading>
      </header>

      <section className="flex flex-col gap-3">
        <h2
          id="holes-title"
          className="text-2xl font-bold"
        >
          Holes
        </h2>
        <ToggleGroup
          variant="outline"
          className="w-full"
          aria-labelledby="holes-title"
          value={[holeChoice]}
          onValueChange={([choice]) => {
            if (choice) setHoleChoice(choice);
          }}
        >
          <ToggleGroupItem
            value="9"
            className="flex-1"
          >
            9
          </ToggleGroupItem>
          <ToggleGroupItem
            value="18"
            className="flex-1"
          >
            18
          </ToggleGroupItem>
          <ToggleGroupItem
            value="custom"
            className="flex-1"
          >
            Custom
          </ToggleGroupItem>
        </ToggleGroup>
        {holeChoice === "custom" && (
          <Stepper
            label="Number of holes"
            lessLabel="Fewer holes"
            moreLabel="More holes"
            value={customHoles}
            min={1}
            max={MAX_HOLES}
            onChange={setCustomHoles}
          />
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-2xl font-bold">Players</h2>
        <ul className="flex flex-col gap-3">
          {rows.map((row, index) => {
            const error = showErrors ? errors[index] : null;
            const errorId = `name-error-${row.key}`;
            return (
              <li key={row.key}>
                <div className="flex items-center gap-2">
                  <ColorPicker
                    label={`Player ${index + 1} color`}
                    color={row.color}
                    holders={Object.fromEntries(
                      rows.flatMap(({ key, name, color }, i) =>
                        key === row.key ? [] : [[color, name.trim() || `Player ${i + 1}`]],
                      ),
                    )}
                    onChange={(color) =>
                      setRows(
                        pickColor(rows, index, color).map((other) =>
                          other.key === row.key ? { ...other, expected: true } : other,
                        ),
                      )
                    }
                  />
                  <Input
                    className="max-[374px]:px-2.5 max-[374px]:text-lg"
                    ref={(input) => {
                      if (input) inputs.current.set(row.key, input);
                      return () => void inputs.current.delete(row.key);
                    }}
                    value={row.name}
                    onChange={(event) =>
                      updateRow(row.key, {
                        name: event.target.value,
                        expected: row.expected || event.target.value.trim() !== "",
                      })
                    }
                    onKeyDown={(event) => handleNameKey(event, index)}
                    placeholder="Name"
                    aria-label={`Player ${index + 1} name`}
                    aria-invalid={error !== null}
                    aria-describedby={error ? errorId : undefined}
                    maxLength={MAX_NAME_LENGTH}
                    autoComplete="off"
                    autoCapitalize="words"
                    spellCheck={false}
                    enterKeyHint={index === rows.length - 1 && (full || !row.name.trim()) ? "done" : "next"}
                  />
                  {rows.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Remove ${row.name.trim() || `player ${index + 1}`}`}
                      onClick={() => removeRow(row.key)}
                    >
                      <X />
                    </Button>
                  )}
                </div>
                {error && (
                  <p
                    id={errorId}
                    className="text-destructive mt-1 ml-18 text-lg font-bold"
                  >
                    {error}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
        <Button
          ref={addButton}
          variant="outline"
          disabled={full}
          onClick={addRow}
        >
          {full ? (
            `${MAX_PLAYERS} players is the most`
          ) : (
            <>
              <Plus />
              Add player
            </>
          )}
        </Button>
      </section>

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={game && isUnfinished(game) ? "Replace your unfinished game?" : "Replace your last game?"}
        description="Its scores will be gone for good."
        confirmLabel="Start new game"
        cancelLabel="Keep my game"
        onConfirm={start}
      />
    </Screen>
  );
}
