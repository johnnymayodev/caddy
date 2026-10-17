import "@/index.css";
import { App } from "@/App.tsx";
import { RouterProvider } from "react-router/dom";
import { StrictMode } from "react";
import { createBrowserRouter } from "react-router";
import { createRoot } from "react-dom/client";

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />,
  </StrictMode>,
);
