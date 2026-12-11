import {useCallback, useEffect, useRef, useState } from "react";

export type ToastType = "success" | "error" | "warning";
export interface ToastData {
    id: number;
    message: string;
    type: ToastType;
}
export function useCartToast() {
    const [toast, setToast] = useState<ToastData | null>(null);
    const toastId = useRef(0);

    const showToast = useCallback((message: string, type: ToastType = "success") => {
        toastId.current += 1;
        setToast({id: toastId.current, message, type});
    }, []);

    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(()=> {
            setToast(null);
        }, 3000);
        return () => clearTimeout(timer);
    }, [toast]);
    return { toast, showToast };
}
