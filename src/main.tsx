import "@/index.css";
import { GameProvider } from "@/game/GameProvider";
import { Home } from "@/pages/Home";
import { Play } from "@/pages/Play";
import { RequireGame } from "@/game/RequireGame";
import { Results } from "@/pages/Results";
import { RouterProvider } from "react-router/dom";
import { Setup } from "@/pages/Setup";
import { StrictMode } from "react";
import { createBrowserRouter } from "react-router";
import { createRoot } from "react-dom/client";

const router = createBrowserRouter([
  { path: "/", element: <Home /> },
  { path: "/setup", element: <Setup /> },
  { element: <RequireGame />, children: [{ path: "/play", element: <Play /> }] },
  { element: <RequireGame finished />, children: [{ path: "/results", element: <Results /> }] },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <GameProvider>
      <RouterProvider router={router} />
    </GameProvider>
  </StrictMode>,
);
