import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";
import "./partners.css";
import "./ai-investigation.css";
import "./ai-reasoning.css";
import "./contact-spacing.css";
import "./calculator.css";
import "./calculator-cloud.css";
import "./calculator-marketplace.css";
import "./calculator-topology.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
