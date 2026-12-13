import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { Product } from "../data/products";
import { getProductById, getProducts } from "../service/productService";

export const fetchProducts = createAsyncThunk("products/fetchAll", getProducts, {
    condition: (_, { getState }) => !(getState() as { products: ProductsState }).products.loading
});

export const fetchProductDetail = createAsyncThunk("products/fetchDetail", async (id: number) => {
    if (!Number.isSafeInteger(id) || id <= 0) throw new Error("Mã sản phẩm không hợp lệ.");
    return getProductById(id);
});

interface ProductsState {
    items: Product[];
    loading: boolean;
    error: string;
    detail: Product | null;
    detailId: number | null;
    detailLoading: boolean;
    detailError: string;
    activeDetailRequest: string | null;
}

const initialState: ProductsState = {
    items: [],
    loading: false,
    error: "",
    detail: null,
    detailId: null,
    detailLoading: false,
    detailError: "",
    activeDetailRequest: null
};

const productsSlice = createSlice({
    name: "products",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(fetchProducts.pending, (state) => {
            state.loading = true;
            state.error = "";
        });

        builder.addCase(fetchProducts.fulfilled, (state, action) => {
            state.loading = false;
            state.items = action.payload;
        });

        builder.addCase(fetchProducts.rejected, (state) => {
            state.loading = false;
            state.error = "Không thể tải danh sách sản phẩm.";
        });

        builder.addCase(fetchProductDetail.pending, (state, action) => {
            state.detail = null;
            state.detailId = action.meta.arg;
            state.detailLoading = true;
            state.detailError = "";
            state.activeDetailRequest = action.meta.requestId;
        });

        builder.addCase(fetchProductDetail.fulfilled, (state, action) => {
            if (state.activeDetailRequest !== action.meta.requestId) return;
            state.detail = action.payload;
            state.detailLoading = false;
            state.activeDetailRequest = null;
        });

        builder.addCase(fetchProductDetail.rejected, (state, action) => {
            if (state.activeDetailRequest !== action.meta.requestId) return;
            state.detailLoading = false;
            state.activeDetailRequest = null;
            state.detailError =
                action.error.message === "Mã sản phẩm không hợp lệ."
                    ? "Không tìm thấy sản phẩm."
                    : "Không thể tải thông tin sản phẩm.";
        });
    }
});
export default productsSlice.reducer;
