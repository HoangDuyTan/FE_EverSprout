import type { ToastData } from "../../hooks/useCartToast";
import "../../styles/common/cartToast.css";

interface Props {
    toast: ToastData | null;
}

function CartToast({ toast }: Props) {
    if (!toast) return null;

    return (
        <div className={`cart-toast cart-toast--${toast.type}`} role={toast.type === "error" ? "alert" : "status"}>
            <span>{toast.message}</span>
        </div>
    );
}
export default CartToast;
