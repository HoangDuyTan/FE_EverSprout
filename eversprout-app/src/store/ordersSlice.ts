import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { cancelOrder, createOrder, getOrdersByUserId, type OrderData, type OrderRecord } from "../service/orderService";

interface OrdersState {
    items: OrderRecord[];
    userId: number | null;
    loading: boolean;
    saving: boolean;
    error: string;
}

const initialState: OrdersState = {
    items: [],
    userId: null,
    loading: false,
    saving: false,
    error: ""
};

function toTime(date: string): number {
    const [day, month, year] = date.split("/").map(Number);
    return new Date(year, month - 1, day).getTime();
}

export const fetchOrders = createAsyncThunk("orders/fetch", async (userId: number) => {
    return getOrdersByUserId(userId);
});

export const placeOrder = createAsyncThunk("orders/place", async (order: OrderData) => {
    return createOrder(order);
});

export const cancelExistingOrder = createAsyncThunk("orders/cancel", async (id: number) => {
    return cancelOrder(id);
});

const ordersSlice = createSlice({
    name: "orders",
    initialState,
    reducers: {
        resetOrders: () => initialState
    },
    extraReducers: (builder) => {
        builder.addCase(fetchOrders.pending, (state, action) => {
            state.userId = action.meta.arg;
            state.items = [];
            state.loading = true;
            state.error = "";
        });

        builder.addCase(fetchOrders.fulfilled, (state, action) => {
            if (state.userId !== action.meta.arg) return;
            state.loading = false;
            state.items = action.payload.sort((a, b) => toTime(b.date) - toTime(a.date));
        });

        builder.addCase(fetchOrders.rejected, (state, action) => {
            if (state.userId !== action.meta.arg) return;
            state.loading = false;
            state.error = "Không thể tải đơn hàng.";
        });

        builder.addCase(placeOrder.pending, (state) => {
            state.saving = true;
            state.error = "";
        });

        builder.addCase(placeOrder.fulfilled, (state, action) => {
            state.saving = false;
            if (state.userId === action.payload.userId) {
                state.items.unshift(action.payload);
            }
        });

        builder.addCase(placeOrder.rejected, (state) => {
            state.saving = false;
            state.error = "Không thể tạo đơn hàng.";
        });

        builder.addCase(cancelExistingOrder.fulfilled, (state, action) => {
            const index = state.items.findIndex((order) => order.id === action.payload.id);
            if (index >= 0) {
                state.items[index] = action.payload;
            }
        });
    }
});

export const { resetOrders } = ordersSlice.actions;
export default ordersSlice.reducer;
