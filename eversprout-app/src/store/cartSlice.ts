import { createAsyncThunk, createSlice, isAnyOf, type PayloadAction } from "@reduxjs/toolkit";
import type { Product, ProductVariant } from "../data/products";
import {
    addCartItem,
    clearCartItems,
    deleteCartItem,
    getCartItems,
    getCartUserId,
    updateCartQuantity,
    type ApiCartItem
} from "../service/cartService";

interface CartPayload {
    userId: number;
    items: ApiCartItem[];
}

interface CartState {
    items: ApiCartItem[];
    ownerId: number | null;
    loading: boolean;
    busy: boolean;
    error: string;
    activeFetch: string | null;
}

const initialState: CartState = {
    items: [],
    ownerId: null,
    loading: false,
    busy: false,
    error: "",
    activeFetch: null
};

async function withCartResult(task: () => Promise<unknown>): Promise<CartPayload> {
    const userId = getCartUserId();
    await task();
    const items = await getCartItems();
    return { userId, items };
}

export const fetchCart = createAsyncThunk("cart/fetch", async () => {
    const userId = getCartUserId();
    const items = await getCartItems();
    return { userId, items };
});

export const addItemToCart = createAsyncThunk(
    "cart/add",
    async (arg: { product: Product; quantity?: number; variant?: ProductVariant }) => {
        return withCartResult(() => addCartItem(arg.product, arg.quantity ?? 1, arg.variant));
    }
);

export const setCartQuantity = createAsyncThunk(
    "cart/changeQuantity",
    async (arg: { id: number; quantity: number }) => {
        return withCartResult(() => updateCartQuantity(arg.id, arg.quantity));
    }
);

export const removeCartItem = createAsyncThunk("cart/remove", async (id: number) => {
    return withCartResult(() => deleteCartItem(id));
});

export const emptyCart = createAsyncThunk("cart/clear", async () => {
    return withCartResult(clearCartItems);
});

const cartSlice = createSlice({
    name: "cart",
    initialState,
    reducers: {
        setCartOwner(state, action: PayloadAction<number | null>) {
            state.ownerId = action.payload;
            state.items = [];
            state.loading = false;
            state.busy = false;
            state.error = "";
            state.activeFetch = null;
        }
    },
    extraReducers: (builder) => {
        builder.addCase(fetchCart.pending, (state, action) => {
            state.loading = true;
            state.error = "";
            state.activeFetch = action.meta.requestId;
        });

        builder.addCase(fetchCart.fulfilled, (state, action) => {
            if (state.activeFetch !== action.meta.requestId) return;
            state.loading = false;
            state.activeFetch = null;
            if (state.ownerId === action.payload.userId) {
                state.items = action.payload.items;
            }
        });

        builder.addCase(fetchCart.rejected, (state, action) => {
            if (state.activeFetch !== action.meta.requestId) return;
            state.loading = false;
            state.activeFetch = null;
            state.error = action.error.message || "Không thể tải giỏ hàng.";
        });

        builder.addMatcher(
            isAnyOf(
                addItemToCart.pending,
                setCartQuantity.pending,
                removeCartItem.pending,
                emptyCart.pending
            ),
            (state) => {
                state.busy = true;
            }
        );

        builder.addMatcher(
            isAnyOf(
                addItemToCart.fulfilled,
                setCartQuantity.fulfilled,
                removeCartItem.fulfilled,
                emptyCart.fulfilled
            ),
            (state, action) => {
                state.busy = false;
                state.error = "";
                if (state.ownerId === action.payload.userId) {
                    state.items = action.payload.items;
                }
            }
        );

        builder.addMatcher(
            isAnyOf(
                addItemToCart.rejected,
                setCartQuantity.rejected,
                removeCartItem.rejected,
                emptyCart.rejected
            ),
            (state) => {
                state.busy = false;
            }
        );
    }
});

export const { setCartOwner } = cartSlice.actions;
export default cartSlice.reducer;
