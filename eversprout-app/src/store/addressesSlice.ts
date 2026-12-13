import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
    createAddress,
    deleteAddress,
    getAddresses,
    updateAddress,
    updateAddressDefault,
    type AddressData,
    type SavedAddress
} from "../service/addressService";

interface AddressState {
    items: SavedAddress[];
    userId: number | null;
    loading: boolean;
    error: string;
}

const initialState: AddressState = {
    items: [],
    userId: null,
    loading: false,
    error: ""
};

export const fetchAddresses = createAsyncThunk("addresses/fetch", async (userId: number) => {
    return getAddresses(userId);
});

export const saveAddress = createAsyncThunk("addresses/save", async (arg: { id?: number; data: AddressData }) => {
    if (arg.id == null) {
        return createAddress(arg.data);
    }
    return updateAddress(arg.id, arg.data);
});

export const removeAddress = createAsyncThunk("addresses/remove", async (id: number) => {
    await deleteAddress(id);
    return id;
});

export const markDefaultAddress = createAsyncThunk(
    "addresses/default",
    async (arg: { id: number; userId: number }) => {
        const addresses = await getAddresses(arg.userId);
        for (const address of addresses) {
            if (address.isDefault && address.id !== arg.id) {
                await updateAddressDefault(address.id, false);
            }
        }
        await updateAddressDefault(arg.id, true);
        return getAddresses(arg.userId);
    }
);

const addressesSlice = createSlice({
    name: "addresses",
    initialState,
    reducers: {
        resetAddresses: () => initialState
    },
    extraReducers: (builder) => {
        builder.addCase(fetchAddresses.pending, (state, action) => {
            state.userId = action.meta.arg;
            state.items = [];
            state.loading = true;
            state.error = "";
        });

        builder.addCase(fetchAddresses.fulfilled, (state, action) => {
            if (state.userId !== action.meta.arg) return;
            state.loading = false;
            state.items = action.payload;
        });

        builder.addCase(fetchAddresses.rejected, (state, action) => {
            if (state.userId !== action.meta.arg) return;
            state.loading = false;
            state.error = "Không thể tải danh sách địa chỉ.";
        });

        builder.addCase(saveAddress.fulfilled, (state, action) => {
            if (state.userId !== action.payload.userId) return;
            const index = state.items.findIndex((item) => item.id === action.payload.id);
            if (index >= 0) {
                state.items[index] = action.payload;
            } else {
                state.items.push(action.payload);
            }
        });

        builder.addCase(removeAddress.fulfilled, (state, action) => {
            state.items = state.items.filter((item) => item.id !== action.payload);
        });

        builder.addCase(markDefaultAddress.fulfilled, (state, action) => {
            if (state.userId === action.meta.arg.userId) {
                state.items = action.payload;
            }
        });
    }
});

export const { resetAddresses } = addressesSlice.actions;
export default addressesSlice.reducer;
