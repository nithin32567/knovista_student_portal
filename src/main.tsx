import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { store } from "./store/store";
import { BlockedUserProvider } from "./contexts/BlockedUserContext";
import "./styles/globals.css";
import "video.js/dist/video-js.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <BlockedUserProvider>
          <App />
        </BlockedUserProvider>
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);
