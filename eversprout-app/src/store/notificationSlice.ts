import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ToastData, ToastType } from "../hooks/useCartToast";

interface NotificationState {
    toast: ToastData | null;
    nextId: number;
}

const initialState: NotificationState = {
    toast: null,
    nextId: 1
};

const notificationSlice = createSlice({
    name: "notification",
    initialState,
    reducers: {
        showNotification(state, action: PayloadAction<{ message: string; type: ToastType }>) {
            state.toast = {
                id: state.nextId++,
                message: action.payload.message,
                type: action.payload.type
            };
        },
        hideNotification(state) {
            state.toast = null;
        }
    }
});

export const { showNotification, hideNotification } = notificationSlice.actions;
export default notificationSlice.reducer;
