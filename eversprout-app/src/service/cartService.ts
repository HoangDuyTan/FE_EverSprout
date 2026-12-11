import apiClient from "../api/apiClient";
import { getProducts, getProductById } from "./productService";
import type { Product, ProductVariant } from "../data/products";

export interface CartRecord {
    id: number;
    userId: number;
    productId: number;
    variantId: string;
    quantity: number;
}

export interface ApiCartItem extends CartRecord {
    product: Product;
    variantName?: string;
    unitPrice: number;
}

function notifyCartUpdated() {
    window.dispatchEvent(new Event("cart-updated"));
}

// lấy acc đang login
export function getCartUserId(): number {
    const userId = Number(localStorage.getItem("eversprout-user-id"));
    const loggedIn = localStorage.getItem( "eversprout-logged-in");

    if (loggedIn !== "true" || !Number.isSafeInteger(userId) || userId <= 0) {
        throw new Error("Vui lòng đăng nhập để sử dụng giỏ hàng.");
    }
    return userId;
}

// lấy ds cart
// gọi Get/cartItems?userId=1, lấy dliệu cart của acc 1
export async function getCartRecords(): Promise<CartRecord[]> {
    const userId = getCartUserId();
    const res = await apiClient.get<CartRecord[]>("/cartItems", {
        params: { userId }
    });
    return res.data;
}
// trả về tên,ảnh,giá,tồn kho &variant hiện tại
export async function getCartItems(): Promise<ApiCartItem[]> {
    const [records, products] = await Promise.all([getCartRecords(), getProducts()]); //cho phép tải 2 collection song song, giảm tg chờ
    return records.map((item) => {
        const product = products.find((p) => p.id === item.productId);

        if (!product) {
            throw new Error(`Không tìm thấy sản phẩm ${item.productId}.`);
        }

        const variant = product.variants?.find((v) => v.id === item.variantId);
        if (product.variants?.length) {
            if (!variant) {
                throw new Error("Phiên bản sản phẩm không còn tồn tại.");
            }
        } else if (item.variantId !== "standard") {
            throw new Error("Phiên bản sản phẩm không hợp lệ.");
        }

        return {
            ...item,
            product,
            variantName: variant?.name,
            unitPrice: variant?.price ?? product.price
        };
    });
}
// thêm sp vào cart
export async function addCartItem(product: Product, quantity: number = 1, variant?: ProductVariant): Promise<CartRecord> {
    const userId = getCartUserId();
    if (!Number.isInteger(quantity) || quantity < 1) {
        throw new Error("Số lượng không hợp lệ.");
    }

    const currentProduct = await getProductById(product.id);
    const variantId = variant?.id ?? currentProduct.variants?.[0]?.id?? "standard";

    //check variant(phiên bản: kích thước cao x thấp) hợp lệ theo từng loại sp(có/ko)
    const hasVariants = (currentProduct.variants?.length ?? 0) > 0;
    if (hasVariants) {
        const validVariant = currentProduct.variants?.some((v) => v.id === variantId);
        if (!validVariant) {
            throw new Error("Phiên bản sản phẩm không hợp lệ.");
        }
    } else if (variantId !== "standard") {
        throw new Error("Phiên bản sản phẩm không hợp lệ.");
    }


    const records = await getCartRecords();
    const inCart = records.filter((item) => item.productId === product.id)
        .reduce((sum, item) => sum + item.quantity, 0);

    if (inCart + quantity > currentProduct.stock) {
        throw new Error("Số lượng vượt quá tồn kho.");
    }

    const existing = records.find((item)=>
        item.productId === product.id && item.variantId === variantId);

    if (existing) {
        const res = await apiClient.patch<CartRecord>(`/cartItems/${existing.id}`, {
            quantity: existing.quantity + quantity
        });
        notifyCartUpdated();
        return res.data;
    }

    const res = await apiClient.post<CartRecord>("/cartItems", {
        userId,
        productId: product.id,
        variantId,
        quantity
    });
    notifyCartUpdated();
    return res.data;
}

// caap nhật số lươngj
export async function updateCartQuantity(cartId: number, quantity: number): Promise<CartRecord> {
    if (!Number.isInteger(quantity) || quantity < 1) {
        throw new Error("Số lượng phải lớn hơn 0.");
    }

    const records = await getCartRecords();
    const item = records.find((r) => r.id === cartId);
    if (!item) {
        throw new Error("Không tìm thấy sản phẩm trong giỏ.");
    }

    const product = await getProductById(item.productId);
    const otherQuantity = records.filter((r) => r.productId === item.productId && r.id !== cartId)
        .reduce((sum, r) => sum + r.quantity, 0);
    if (otherQuantity + quantity > product.stock) {
        throw new Error("Số lượng vượt quá tồn kho.");
    }

    const res = await apiClient.patch<CartRecord>(
        `/cartItems/${cartId}`,
        { quantity }
    );
    notifyCartUpdated();
    return res.data;
}

// xóa
export async function deleteCartItem(cartId: number) {
    const records = await getCartRecords();
    if (!records.some((item) => item.id === cartId)) {
        throw new Error("Không tìm thấy sản phẩm trong giỏ.");
    }
    await apiClient.delete(`/cartItems/${cartId}`);
    notifyCartUpdated();
}

export async function clearCartItems() {
    const records = await getCartRecords();
    for (const item of records) {
        await apiClient.delete(`/cartItems/${item.id}`);
    }
    notifyCartUpdated();
}
