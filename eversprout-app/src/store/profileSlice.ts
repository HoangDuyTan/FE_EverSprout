import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getUserById, updateUser, type User } from "../service/userService";

type PublicUser = Omit<User, "password">;

interface ProfileState {
    current: PublicUser | null;
    userId: number | null;
    loading: boolean;
    error: string;
}

interface ProfileData {
    id: number;
    fullName: string;
    phone: string;
    birthday: string;
    gender: string;
}

const initialState: ProfileState = {
    current: null,
    userId: null,
    loading: false,
    error: ""
};

async function getPublicProfile(userId: number): Promise<PublicUser> {
    const { password: _password, ...user } = await getUserById(userId);
    void _password;
    return user;
}

export const fetchProfile = createAsyncThunk("profile/fetch", getPublicProfile);

export const saveProfile = createAsyncThunk("profile/save", async (data: ProfileData) => {
    await updateUser(data.id, data.fullName, data.phone, data.birthday, data.gender);
    return getPublicProfile(data.id);
});

const profileSlice = createSlice({
    name: "profile",
    initialState,
    reducers: {
        resetProfile: () => initialState
    },
    extraReducers: (builder) => {
        builder.addCase(fetchProfile.pending, (state, action) => {
            state.userId = action.meta.arg;
            state.current = null;
            state.loading = true;
            state.error = "";
        });

        builder.addCase(fetchProfile.fulfilled, (state, action) => {
            if (state.userId !== action.meta.arg) return;
            state.loading = false;
            state.current = action.payload;
        });

        builder.addCase(fetchProfile.rejected, (state, action) => {
            if (state.userId !== action.meta.arg) return;
            state.loading = false;
            state.error = "Không thể tải thông tin tài khoản.";
        });

        builder.addCase(saveProfile.fulfilled, (state, action) => {
            if (state.userId === action.payload.id) {
                state.current = action.payload;
            }
        });
    }
});

export const { resetProfile } = profileSlice.actions;
export default profileSlice.reducer;
