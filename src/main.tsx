import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import "./index.css";
import App from "./App.tsx";

// Pages are pre-rendered at build time with their title and meta tags in the
// <head>. Once React takes over it writes the same tags itself, so drop the
// pre-rendered copies first to avoid duplicates.
document.querySelectorAll("[data-prerendered]").forEach((el) => el.remove());

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </HelmetProvider>
  </StrictMode>
);
