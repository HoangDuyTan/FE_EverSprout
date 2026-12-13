import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { showNotification } from "../store/notificationSlice";

export type ToastType = "success" | "error" | "warning";

export interface ToastData {
    id: number;
    message: string;
    type: ToastType;
}

export function useCartToast() {
    const dispatch = useAppDispatch();
    const toast = useAppSelector((state) => state.notification.toast);

    const showToast = useCallback((message: string, type: ToastType = "success") => {
        dispatch(showNotification({ message, type }));
    }, [dispatch]);

    return { toast, showToast };
}
