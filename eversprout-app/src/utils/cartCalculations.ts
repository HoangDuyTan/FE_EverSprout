import type { ApiCartItem } from "../service/cartService";

export const FREE_SHIPPING_LIMIT = 300000;
export const SHIPPING_FEE = 30000;
export const COUPON_CODE = "MAXANH10";

export function getQuantityInCart(cart: ApiCartItem[], productId: number) {
    return cart.filter((item) => item.productId === productId)
        .reduce((sum, item) => sum + item.quantity, 0);
}

export function validateCart(cart: ApiCartItem[]) {
    for (const item of cart) {
        const product = item.product;

        if (!Number.isInteger(item.quantity) || item.quantity < 1) {
            return `Số lượng ${product.name} không hợp lệ.`;
        }

        if (getQuantityInCart(cart, product.id) > product.stock) {
            return `${product.name} đã vượt quá tồn kho.`;
        }

        const variants = product.variants ?? [];
        if (variants.length > 0) {
            const exists = variants.some((variant) => variant.id === item.variantId);
            if (!exists) {
                return `Phiên bản của ${product.name} không còn hợp lệ.`;
            }
        } else if (item.variantId !== "standard") {
            return `Phiên bản của ${product.name} không còn hợp lệ.`;
        }
    }

    return "";
}

export function calculateCart(cart: ApiCartItem[], couponApplied: boolean) {
    const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_LIMIT ? 0 : SHIPPING_FEE;
    const discount = couponApplied ? Math.round(subtotal * 0.1) : 0;
    const total = Math.max(0, subtotal + shipping - discount);
    const remaining = Math.max(0, FREE_SHIPPING_LIMIT - subtotal);

    return { subtotal, shipping, discount, total, remaining };
}
