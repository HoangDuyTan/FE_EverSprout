import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface AuthState { userId: number | null; loggedIn: boolean; }
const storedId = Number(localStorage.getItem("eversprout-user-id"));
const valid = localStorage.getItem("eversprout-logged-in") === "true" && Number.isSafeInteger(storedId) && storedId > 0;
const initialState: AuthState = { userId: valid ? storedId : null, loggedIn: valid };
const authSlice = createSlice({ name: "auth", initialState, reducers: {
    loginSuccess(state, action: PayloadAction<number>) { state.userId = action.payload; state.loggedIn = true; },
    logout() { return { userId: null, loggedIn: false }; }
}});
export const { loginSuccess, logout } = authSlice.actions;
export default authSlice.reducer;
