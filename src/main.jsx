import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
      <App />

  </React.StrictMode>
);

// reveal the root container once React has mounted to avoid FOUC/flash
try {
  const rootEl = document.getElementById('root');
  if (rootEl && rootEl.classList.contains('hide-until-ready')) {
    rootEl.classList.remove('hide-until-ready');
    // also set visibility explicitly in case of strong caching
    rootEl.style.visibility = 'visible';
  }
} catch (e) {
  // noop
}

