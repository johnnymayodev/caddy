import "@/index.css";
import { Home } from "@/pages/Home";
import { RouterProvider } from "react-router/dom";
import { StrictMode } from "react";
import { createBrowserRouter } from "react-router";
import { createRoot } from "react-dom/client";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Home />,
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
