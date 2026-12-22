import { ChevronLeft, Plus, X } from "lucide-react";
import { MAX_HOLES, MAX_NAME_LENGTH, MAX_PLAYERS, nameErrors, nextColor } from "@/game/setup";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ButtonLink";
import { ColorPicker } from "@/pages/setup/ColorPicker";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Input } from "@/components/ui/input";
import type { KeyboardEvent } from "react";
import type { PlayerColor } from "@/game/playerColors";
import { Screen } from "@/components/Screen";
import { Stepper } from "@/components/Stepper";
import { flushSync } from "react-dom";
import { useGame } from "@/game/GameProvider";
import { useNavigate } from "react-router";

type PlayerRow = { key: number; name: string; color: PlayerColor };

export function Setup() {
  const { game, dispatch } = useGame();
  const navigate = useNavigate();
  const [holeChoice, setHoleChoice] = useState("18");
  const [customHoles, setCustomHoles] = useState(18);
  const [rows, setRows] = useState<PlayerRow[]>([{ key: 0, name: "", color: nextColor([]) }]);
  const [showErrors, setShowErrors] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const inputs = useRef(new Map<number, HTMLInputElement>());
  const addButton = useRef<HTMLButtonElement>(null);

  const errors = nameErrors(rows.map(({ name }) => name));
  const full = rows.length >= MAX_PLAYERS;

  function updateRow(key: number, change: Partial<PlayerRow>) {
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...change } : row)));
  }

  // flushSync puts the new row on the page before it is focused, inside the tap, so phones open the keyboard.
  function addRow() {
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
      players: rows.map(({ name, color }) => ({ name: name.trim(), color })),
      holeCount: holeChoice === "custom" ? customHoles : Number(holeChoice),
    });
    void navigate("/play", { replace: true });
  }

  function handleStart() {
    const firstError = errors.findIndex((error) => error !== null);
    if (firstError !== -1) {
      setShowErrors(true);
      inputs.current.get(rows[firstError].key)?.focus();
    } else if (game?.status === "playing") {
      setConfirming(true);
    } else {
      start();
    }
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
        <ButtonLink
          to="/"
          aria-label="Back"
          variant="ghost"
          size="icon"
        >
          <ChevronLeft className="size-10" />
        </ButtonLink>
        <h1 className="text-4xl font-bold">New game</h1>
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
                    taken={rows.filter(({ key }) => key !== row.key).map(({ color }) => color)}
                    onChange={(color) => updateRow(row.key, { color })}
                  />
                  <Input
                    ref={(input) => {
                      if (input) inputs.current.set(row.key, input);
                      return () => void inputs.current.delete(row.key);
                    }}
                    value={row.name}
                    onChange={(event) => updateRow(row.key, { name: event.target.value })}
                    onKeyDown={(event) => handleNameKey(event, index)}
                    placeholder="Name"
                    aria-label={`Player ${index + 1} name`}
                    aria-invalid={error !== null}
                    aria-describedby={error ? errorId : undefined}
                    maxLength={MAX_NAME_LENGTH}
                    autoComplete="off"
                    autoCapitalize="words"
                    spellCheck={false}
                    enterKeyHint="next"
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
        title="Replace your current game?"
        description="Its scores will be gone for good."
        confirmLabel="Start new game"
        cancelLabel="Keep my game"
        onConfirm={start}
      />
    </Screen>
  );
}
