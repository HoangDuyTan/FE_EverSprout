import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { Guide } from "../data/guides";
import { getGuides, getGuideById } from "../service/guideService";

export const fetchGuides = createAsyncThunk("guides/fetchAll", getGuides);
export const fetchGuideDetail = createAsyncThunk("guides/fetchDetail", async (id: number) => {
    if (!Number.isSafeInteger(id) || id <= 0) throw new Error("Mã bài viết không hợp lệ.");
    return getGuideById(id);
});

interface GuideState {
    items: Guide[];
    loading: boolean;
    error: string;
    detail: Guide | null;
    detailLoading: boolean;
    detailError: string;
    activeDetailRequest: string | null;
}

const initialState: GuideState = {
    items: [],
    loading: false,
    error: "",
    detail: null,
    detailLoading: false,
    detailError: "",
    activeDetailRequest: null
};

const guideSlice = createSlice({
    name: "guides",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(fetchGuides.pending, (state) => {
            state.loading = true;
            state.error = "";
        });

        builder.addCase(fetchGuides.fulfilled, (state, action) => {
            state.items = action.payload;
            state.loading = false;
        });

        builder.addCase(fetchGuides.rejected, (state) => {
            state.loading = false;
            state.error = "Không thể tải danh sách cẩm nang.";
        });

        builder.addCase(fetchGuideDetail.pending, (state, action) => {
            state.detail = null;
            state.detailLoading = true;
            state.detailError = "";
            state.activeDetailRequest = action.meta.requestId;
        });

        builder.addCase(fetchGuideDetail.fulfilled, (state, action) => {
            if (state.activeDetailRequest !== action.meta.requestId) return;
            state.detail = action.payload;
            state.detailLoading = false;
            state.activeDetailRequest = null;
        });

        builder.addCase(fetchGuideDetail.rejected, (state, action) => {
            if (state.activeDetailRequest !== action.meta.requestId) return;
            state.detailLoading = false;
            state.activeDetailRequest = null;
            state.detailError =
                action.error.message === "Mã bài viết không hợp lệ."
                    ? "Mã bài viết không hợp lệ."
                    : "Không tìm thấy bài viết.";
        });
    }
});
export default guideSlice.reducer;
