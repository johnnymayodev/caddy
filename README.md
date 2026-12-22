# caddy

A website for tracking your mini golf game. Made for phones, with big buttons and high contrast so it is easy to use outside.

- 1 to 6 players, each with their own color
- 9 holes, 18 holes, or any number up to 36
- Optional par for each hole; with a par on every hole played, scores also show against par
- Fix any hole you have already scored
- End early and pick the round back up later
- Share the results as text

There are no accounts. The current game is saved in your browser, so a refresh doesn't lose it. Starting a new game replaces it, but keeps the same players and number of holes to save typing.

## Development

You need [Bun](https://bun.sh).

```sh
bun install
bun run dev
```

| Command           | What it does                         |
| ----------------- | ------------------------------------ |
| `bun run dev`     | Starts the development server        |
| `bun run test`    | Runs the tests                       |
| `bun run lint`    | Checks the code with ESLint          |
| `bun run format`  | Formats the code with Prettier       |
| `bun run build`   | Checks types and builds into `dist/` |
| `bun run preview` | Serves the built site locally        |

Sharing needs HTTPS or `localhost`, so it won't work if you open the development server on a phone by IP address.

## Where things are

- `src/game/`: rules, scoring, saving and sharing
- `src/pages/`: the Home, Setup, Scorecard and Results screens
- `src/components/`: shared pieces; `ui/` holds [shadcn/ui](https://ui.shadcn.com) components edited for larger sizes, so adding one again would undo that
