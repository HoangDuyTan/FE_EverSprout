import { useEffect } from "react";
import CartToast from "./CartToast";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { hideNotification } from "../../store/notificationSlice";

export default function NotificationHost() {
    const dispatch = useAppDispatch();
    const toast = useAppSelector((state) => state.notification.toast);

    useEffect(() => {
        if (!toast) return;
        const timer = window.setTimeout(() => {
            dispatch(hideNotification());
        }, 3000);
        return () => {
            window.clearTimeout(timer);
        };
    }, [toast, dispatch]);

    return <CartToast toast={toast} />;
}
