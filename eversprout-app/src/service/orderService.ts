import apiClient from "../api/apiClient";

export type OrderStatus = "all" | "shipping" | "completed" | "cancelled";

export interface OrderItem {
    productId: number;
    variantId?: string;
    quantity: number;
}

export interface OrderData {
    userId: number;
    code: string;
    date: string;
    status: Exclude<OrderStatus, "all">;
    paymentMethod?: "cod" | "vnpay";
    paymentStatus?: "pending" | "paid";
    shippingMethod?: "standard" | "express";
    recipient?: {
        fullName: string;
        phone: string;
        email: string;
        address: string;
        note: string;
    };
    items: OrderItem[];
    total: number;
}

export interface OrderRecord extends OrderData {
    id: number;
}

export async function getOrdersByUserId(userId: number) {
    const res = await apiClient.get<OrderRecord[]>("/orders", {
        params: { userId }
    });
    return res.data.filter((order) => Number(order.userId) === userId);
}

export async function createOrder(order: OrderData) {
    const res = await apiClient.post<OrderRecord>("/orders", order);
    return res.data;
}

export async function cancelOrder(orderId: number) {
    const res = await apiClient.patch<OrderRecord>(`/orders/${orderId}`, {
        status: "cancelled"
    });
    return res.data;
}
