import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/fonts.css";
import "./styles/base.css";
import "./styles/chapters.css";
import "./styles/scenes.css";
import "./styles/projects.css";
import "./styles/short.css";
import "./styles/films.css";
import "./styles/sets.css";
import "./styles/phone.css";
import App from "./App.jsx";
import WatchupInit from "./watchup.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <WatchupInit>
      <App />
    </WatchupInit>
  </StrictMode>,
);
