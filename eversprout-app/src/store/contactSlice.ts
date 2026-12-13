import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { createContact, type Contact } from "../service/contactService";

export const submitContact = createAsyncThunk("contact/submit", (data: Contact) => createContact(data));

interface ContactState {
    loading: boolean;
    submitted: boolean;
    error: string;
}

const initialState: ContactState = {
    loading: false,
    submitted: false,
    error: ""
};

const contactSlice = createSlice({
    name: "contact",
    initialState,
    reducers: {
        resetContact: () => initialState
    },
    extraReducers: (builder) => {
        builder.addCase(submitContact.pending, (state) => {
            state.loading = true;
            state.error = "";
            state.submitted = false;
        });

        builder.addCase(submitContact.fulfilled, (state) => {
            state.loading = false;
            state.submitted = true;
        });

        builder.addCase(submitContact.rejected, (state) => {
            state.loading = false;
            state.error = "Không thể gửi yêu cầu. Vui lòng thử lại.";
        });
    }
});

export const { resetContact } = contactSlice.actions;
export default contactSlice.reducer;
