import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export const favoritesStorageKey = (userId: number | null) => `eversprout-favorites-${userId ?? "guest"}`;

export function readFavoriteIds(userId: number | null): number[] {
    try {
        const stored = localStorage.getItem(favoritesStorageKey(userId));
        const fallback = userId === null ? localStorage.getItem("eversprout-favorites") : null;
        const parsed: unknown = JSON.parse(stored ?? fallback ?? "[]");
        return Array.isArray(parsed) ? parsed.filter((x) => Number.isSafeInteger(x) && x > 0) : [];
    } catch {
        return [];
    }
}

function initialOwner(): number | null {
    const id = Number(localStorage.getItem("eversprout-user-id"));
    return localStorage.getItem("eversprout-logged-in") === "true" && Number.isSafeInteger(id) && id > 0 ? id : null;
}

const favoritesSlice = createSlice({
    name: "favorites",
    initialState: { ids: readFavoriteIds(initialOwner()) },
    reducers: {
        setFavoriteIds: (state, action: PayloadAction<number[]>) => {
            state.ids = action.payload;
        },
        toggleFavorite: (state, action: PayloadAction<number>) => {
            state.ids = state.ids.includes(action.payload)
                ? state.ids.filter((id) => id !== action.payload)
                : [...state.ids, action.payload];
        },
        clearFavorites: (state) => {
            state.ids = [];
        }
    }
});

export const { setFavoriteIds, toggleFavorite, clearFavorites } = favoritesSlice.actions;
export default favoritesSlice.reducer;
