import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import "@/styles/variables.css";
import "@/styles/themes.css";
import "@/styles/globals.css";
import "@/styles/components.css";
import "@/styles/modules.css";

import Root from "@/app/Root";
import { ThemeProvider } from "@/contexts/ThemeContext";

ReactDOM.createRoot(
  document.getElementById("root")!
).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <Root />
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);

// Makes the website installable. Not while developing: saved files would hide
// your latest changes.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").catch(() => {
    // The website works without it.
  });
}

// After an update, an open tab may ask for a file that is gone. Load the new
// version once. The time check stops it from reloading again and again.
window.addEventListener("vite:preloadError", () => {
  const last = Number(sessionStorage.getItem("cybrez-reloaded-at"));
  if (Date.now() - last < 60_000) return;
  sessionStorage.setItem("cybrez-reloaded-at", String(Date.now()));
  window.location.reload();
});
