import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import { getProducts } from "../service/productService";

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

interface ChatRequest {
    question: string;
    history: Pick<ChatMessage, "role" | "content">[];
}

async function loadProductContext() {
    try {
        const items = await getProducts();
        return items.slice(0, 40).map((item) => ({
            id: item.id,
            name: item.name,
            price: item.price,
            stock: item.stock,
            category: item.category,
            ecology: item.ecology || "",
            propagation: item.propagation || ""
        }));
    } catch {
        return [];
    }
}

function getChatErrorMessage(error: unknown): string {
    if (!axios.isAxiosError(error)) return "Chưa kết nối được trợ lý AI. Bạn thử lại nhé.";
    if (error.code === "ECONNABORTED") return "AI đang khởi động hoặc phản hồi chậm. Bạn thử lại sau ít phút nhé.";
    if (!error.response) return "Chưa kết nối được trợ lý AI. Hãy kiểm tra server AI đã chạy chưa.";

    switch (error.response.status) {
        case 429:
            return "AI đang quá tải lượt gọi. Bạn thử lại sau nhé.";
        case 503:
            return "Backend AI chưa được cấu hình API key.";
        case 422:
            return "Câu hỏi chưa hợp lệ. Bạn nhập lại giúp mình nhé.";
        default:
            return "Trợ lý AI đang gặp lỗi. Bạn thử lại sau nhé.";
    }
}

export const sendChatMessage = createAsyncThunk<ChatResponse, ChatRequest, { rejectValue: string }>(
    "chat/send",
    async ({ question, history }, { rejectWithValue }) => {
        try {
            const products = await loadProductContext();
            const response = await axios.post<ChatResponse>(
                `${AI_URL}/api/chat`,
                { question, history, products },
                { timeout: 120000 }
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(getChatErrorMessage(error));
        }
    }
);

const chatSlice = createSlice({
    name: "chat",
    initialState,
    reducers: {
        setChatOpen(state, action: PayloadAction<boolean>) {
            state.isOpen = action.payload;
        },
        addUserMessage(state, action: PayloadAction<string>) {
            state.messages.push({ id: state.nextId++, role: "user", content: action.payload });
        },
        resetChat() {
            return initialState;
        }
    },
    extraReducers: (builder) => {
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

export const { setChatOpen, addUserMessage, resetChat } = chatSlice.actions;
export default chatSlice.reducer;
