import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getUserById, updateUser, type User } from "../service/userService";

type PublicUser = Omit<User, "password">;
async function publicProfile(userId: number): Promise<PublicUser> {
    const { password: _hidden, ...user } = await getUserById(userId);
    void _hidden;
    return user;
}
export const fetchProfile = createAsyncThunk("profile/fetch", publicProfile);
export const saveProfile = createAsyncThunk("profile/save", (data: {id: number; fullName: string; phone: string; birthday: string; gender: string}) =>
    updateUser(data.id, data.fullName, data.phone, data.birthday, data.gender).then(() => publicProfile(data.id))
);
interface ProfileState { current: PublicUser | null; userId: number | null; loading: boolean; error: string; }
const initialState: ProfileState = { current: null, userId: null, loading: false, error: "" };
const profileSlice = createSlice({ name: "profile", initialState, reducers: {
    resetProfile: () => initialState
}, extraReducers: builder => {
    builder.addCase(fetchProfile.pending, (state, action) => {
        state.userId = action.meta.arg; state.current = null; state.loading = true; state.error = "";
    });
    builder.addCase(fetchProfile.fulfilled, (state, action) => {
        if (state.userId !== action.meta.arg) return;
        state.loading = false; state.current = action.payload;
    });
    builder.addCase(fetchProfile.rejected, (state, action) => {
        if (state.userId !== action.meta.arg) return;
        state.loading = false; state.error = "Không thể tải thông tin tài khoản.";
    });
    builder.addCase(saveProfile.fulfilled, (state, action) => {
        if (state.userId === action.payload.id) state.current = action.payload;
    });
}});
export const { resetProfile } = profileSlice.actions;
export default profileSlice.reducer;
