import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/newsreader/opsz.css";
import "@fontsource-variable/newsreader/opsz-italic.css";
import "@fontsource-variable/geist";
import "./styles/base.css";
import "./styles/canvas.css";
import "./styles/list.css";
import App from "./App.jsx";
import WatchupInit from "./watchup.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode><WatchupInit><App /></WatchupInit></StrictMode>,
);
