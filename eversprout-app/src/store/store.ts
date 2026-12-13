import { configureStore } from "@reduxjs/toolkit";
import products from "./productSlice";
import guides from "./guideSlice";
import favorites, {
    favoritesStorageKey,
    readFavoriteIds,
    setFavoriteIds
} from "./favoritesSlice";
import contact from "./contactSlice";
import chat, { resetChat } from "./chatSlice";
import auth from "./authSlice";
import orders, { resetOrders } from "./ordersSlice";
import addresses, { resetAddresses } from "./addressesSlice";
import profile, { resetProfile } from "./profileSlice";
import cart, { setCartOwner } from "./cartSlice";
import notification from "./notificationSlice";

export const store = configureStore({
    reducer: {
        products,
        guides,
        favorites,
        contact,
        chat,
        auth,
        orders,
        addresses,
        profile,
        cart,
        notification
    }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

let owner = store.getState().auth.userId;
let favoriteIds = store.getState().favorites.ids;
let authSnapshot = store.getState().auth;

store.dispatch(setCartOwner(owner));

store.subscribe(() => {
    const state = store.getState();

    if (state.auth !== authSnapshot) {
        authSnapshot = state.auth;
        if (state.auth.loggedIn && state.auth.userId != null) {
            localStorage.setItem("eversprout-logged-in", "true");
            localStorage.setItem("eversprout-user-id", String(state.auth.userId));
        } else {
            localStorage.removeItem("eversprout-logged-in");
            localStorage.removeItem("eversprout-user-id");
        }
    }

    if (state.auth.userId !== owner) {
        owner = state.auth.userId;
        const nextFavorites = readFavoriteIds(owner);
        favoriteIds = nextFavorites;
        store.dispatch(setFavoriteIds(nextFavorites));
        store.dispatch(setCartOwner(owner));
        store.dispatch(resetOrders());
        store.dispatch(resetAddresses());
        store.dispatch(resetProfile());
        store.dispatch(resetChat());
        return;
    }

    if (state.favorites.ids !== favoriteIds) {
        favoriteIds = state.favorites.ids;
        localStorage.setItem(favoritesStorageKey(owner), JSON.stringify(state.favorites.ids));
    }
});
