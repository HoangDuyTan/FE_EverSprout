import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface AuthState {
    userId: number | null;
    loggedIn: boolean;
}

function readStoredUserId(): number | null {
    const id = Number(localStorage.getItem("eversprout-user-id"));
    const loggedIn = localStorage.getItem("eversprout-logged-in") === "true";
    return loggedIn && Number.isSafeInteger(id) && id > 0 ? id : null;
}

const storedUserId = readStoredUserId();

const initialState: AuthState = {
    userId: storedUserId,
    loggedIn: storedUserId !== null
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        loginSuccess(state, action: PayloadAction<number>) {
            state.userId = action.payload;
            state.loggedIn = true;
        },
        logout(state) {
            state.userId = null;
            state.loggedIn = false;
        }
    }
});

export const { loginSuccess, logout } = authSlice.actions;
export default authSlice.reducer;
