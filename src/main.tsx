import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { MotionConfig } from "motion/react";
import "@fontsource-variable/manrope/index.css";
import "@fontsource/the-nautigal/latin-400.css";
import "./styles/main.css";
import App from "./App";
createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <MotionConfig reducedMotion="user">
      <Routes>
        <Route path="/" element={<App />} />
      </Routes>
    </MotionConfig>
  </BrowserRouter>,
);
