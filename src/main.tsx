import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { preloadPath } from "./app/routePreload";
import "./index.css";

const root = createRoot(document.getElementById("root")!);

// The first page's chunk is fetched before the first render, so the page is
// drawn as soon as it arrives instead of behind "Loading route…" (which React
// 19 would hold on screen for up to 300 ms more). See src/app/lazyPage.tsx.
void preloadPath(window.location.pathname).then(() => root.render(<App />));
