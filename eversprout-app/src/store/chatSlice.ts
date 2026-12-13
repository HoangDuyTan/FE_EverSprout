import {createAsyncThunk, createSlice, type PayloadAction} from "@reduxjs/toolkit";
import axios from "axios";
import {getProducts} from "../service/productService";

const AI_URL = (import.meta.env.VITE_CHAT_API_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

export interface ChatSource {
    ref: number;
    title: string;
    page: number;
    url: string;
    score: number;
}

export interface ChatMessage {
    id: number;
    role: "user" | "assistant";
    content: string;
    isWelcome?: boolean;
    isError?: boolean;
    intent?: string;
    sources?: ChatSource[];
}

interface ChatResponse {
    answer: string;
    intent: string;
    sources: ChatSource[];
}

interface ChatState {
    isOpen: boolean;
    messages: ChatMessage[];
    loading: boolean;
    nextId: number;
    requestId: string | null;
}

const welcome: ChatMessage = {
    id: 0,
    role: "assistant",
    content: "Xin chào! Mình là EverSprout AI. Bạn muốn tìm cây giống, hỏi giá hay tư vấn chăm sóc cây?",
    isWelcome: true
};

const initialState: ChatState = {
    isOpen: false,
    messages: [welcome],
    loading: false,
    nextId: 1,
    requestId: null
};

export const sendChatMessage = createAsyncThunk<ChatResponse, {
    question: string;
    history: {
        role: "user" | "assistant";
        content: string
    }[]
}, { rejectValue: string }>(
    "chat/send", async ({question, history}, {rejectWithValue}) => {
        try {
            const products = await getProducts().then(items => items.slice(0, 40).map(item => ({
                id: item.id,
                name: item.name,
                price: item.price,
                stock: item.stock,
                category: item.category,
                ecology: item.ecology || "",
                propagation: item.propagation || ""
            }))).catch(() => []);

            const response = await axios.post<ChatResponse>(`${AI_URL}/api/chat`, {
                question,
                history,
                products
            }, {timeout: 90000});
            return response.data;
        } catch (error) {
            let message = "Chưa kết nối được trợ lý AI. Bạn thử lại nhé.";
            if (axios.isAxiosError(error)) {
                if (error.response?.status === 429) message = "AI đang quá tải lượt gọi. Bạn thử lại sau nhé.";
                if (error.response?.status === 503) message = "Backend AI chưa được cấu hình API key.";
            }
            return rejectWithValue(message);
        }
    }
);
const chatSlice = createSlice({
    name: "chat", initialState, reducers: {
        setChatOpen(state, action: PayloadAction<boolean>) {
            state.isOpen = action.payload;
        },
        addUserMessage(state, action: PayloadAction<string>) {
            state.messages.push({id: state.nextId++, role: "user", content: action.payload});
        },
        resetChat() {
            return initialState;
        }
    }, extraReducers: builder => {
        builder.addCase(sendChatMessage.pending, (state, action) => {
            state.loading = true;
            state.requestId = action.meta.requestId;
        });
        builder.addCase(sendChatMessage.fulfilled, (state, action) => {
            if (state.requestId !== action.meta.requestId) return;
            state.requestId = null;
            state.messages.push({
                id: state.nextId++,
                role: "assistant",
                content: action.payload.answer,
                sources: action.payload.sources || [],
                intent: action.payload.intent
            });
            state.loading = false;
        });
        builder.addCase(sendChatMessage.rejected, (state, action) => {
            if (state.requestId !== action.meta.requestId) return;
            state.requestId = null;
            state.messages.push({
                id: state.nextId++,
                role: "assistant",
                content: action.payload || "Không kết nối được AI.",
                isError: true
            });
            state.loading = false;
        });
    }
});
export const {setChatOpen, addUserMessage, resetChat} = chatSlice.actions;
export default chatSlice.reducer;
