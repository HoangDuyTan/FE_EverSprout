import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import "./styles/globals.css";
import App from "./App.tsx";
import { store } from "./store/store";

createRoot(document.getElementById("root")!).render(
    <Provider store={store}>
        <App />
    </Provider>
);
