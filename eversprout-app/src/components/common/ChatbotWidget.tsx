import {useEffect, useRef, useState} from "react";
import axios from "axios";
import {Bot, MessageCircle, Send, X} from "lucide-react";
import {Link} from "react-router-dom";
import {getProducts} from "../../service/productService";
import "../../styles/common/chatbot-widget.css";

type Source = {
    ref: number;
    title: string;
    page: number;
    url: string;
};

type ChatMessage = {
    id: number;
    role: "user" | "assistant";
    content: string;
    sources?: Source[];
    intent?: string;
    isWelcome?: boolean;
    isError?: boolean;
};

type ChatResponse = {
    answer: string;
    sources: Source[];
    intent: string;
};

const AI_URL = (import.meta.env.VITE_CHAT_API_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const suggestions = ["Shop có bán cây bưởi không?", "Cách chăm sóc cây cam quýt?", "Cây nào dễ trồng?"];

export default function ChatbotWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            id: 0,
            role: "assistant",
            content: "Xin chào! Mình là EverSprout AI. Bạn muốn tìm cây giống, hỏi giá hay tư vấn chăm sóc cây?",
            isWelcome: true,
        },
    ]);
    const nextId = useRef(1);
    const messageList = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen && messageList.current) {
            messageList.current.scrollTop = messageList.current.scrollHeight;
        }
    }, [isOpen, messages, loading]);

    async function sendMessage(value: string) {
        const question = value.trim();
        if (question.length < 2 || loading) return;

        const history = messages
            .filter((message) => !message.isWelcome && !message.isError)
            .slice(-8)
            .map(({role, content}) => ({role, content: content.slice(0, 1500)}));

        setMessages((prev) => [...prev, {id: nextId.current++, role: "user", content: question}]);
        setInput("");
        setLoading(true);

        try {
            const products = await getProducts().then((items) => items.slice(0, 40).map((item) => ({
                id: item.id,
                name: item.name,
                price: item.price,
                stock: item.stock,
                category: item.category,
                ecology: item.ecology || "",
                propagation: item.propagation || "",
            }))).catch(() => []);

            const response = await axios.post<ChatResponse>(`${AI_URL}/api/chat`, {
                question,
                history,
                products,
            }, {timeout: 90000});

            setMessages((prev) => [...prev, {
                id: nextId.current++,
                role: "assistant",
                content: response.data.answer,
                sources: response.data.sources || [],
                intent: response.data.intent,
            }]);
        } catch (error) {
            let content = "Chưa kết nối được trợ lý AI. Bạn thử lại nhé.";
            if (axios.isAxiosError(error)) {
                if (error.response?.status === 429) content = "AI đang quá tải lượt gọi. Bạn thử lại sau nhé.";
                if (error.response?.status === 503) content = "Backend AI chưa được cấu hình API key.";
            }
            setMessages((prev) => [...prev, {
                id: nextId.current++, role: "assistant", content, isError: true,
            }]);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="chatbot-widget">
            {isOpen ? (
                <section className="chatbot-box" role="dialog" aria-label="Trợ lý EverSprout AI">
                    <div className="chatbot-header">
                        <div className="chatbot-header-info">
                            <div className="chatbot-avatar"><Bot size={20}/></div>
                            <div>
                                <strong>EverSprout AI</strong>
                                <span>Tư vấn cây giống và sản phẩm</span>
                            </div>
                        </div>
                        <button type="button" className="chatbot-close" onClick={() => setIsOpen(false)}
                                aria-label="Đóng chatbot">
                            <X size={20}/>
                        </button>
                    </div>

                    <div className="chatbot-content" ref={messageList} aria-live="polite"
                         aria-relevant="additions text">
                        {messages.map((message) => (
                            <div key={message.id}
                                 className={`chatbot-message ${message.role === "user" ? "user-message" : "bot-message"}`}>
                                {message.role === "assistant" && <div className="message-avatar"><Bot size={16}/></div>}
                                <div className="chatbot-message-body">
                                    <div
                                        className={`message-content ${message.isError ? "chatbot-error" : ""}`}>{message.content}</div>
                                    {message.intent === "product" && (
                                        <Link to="/products" className="chatbot-products-link"
                                              onClick={() => setIsOpen(false)}>
                                            Xem tất cả sản phẩm
                                        </Link>
                                    )}
                                    {!!message.sources?.length && (
                                        <details className="chatbot-sources">
                                            <summary>Nguồn tham khảo ({message.sources.length})</summary>
                                            <ul>
                                                {message.sources.map((source) => (
                                                    <li key={source.ref}>
                                                        [{source.ref}] <a href={source.url} target="_blank"
                                                                          rel="noopener noreferrer">
                                                        {source.title}
                                                    </a> — Trang PDF {source.page}
                                                    </li>
                                                ))}
                                            </ul>
                                        </details>
                                    )}
                                </div>
                            </div>
                        ))}
                        {messages.length === 1 && (
                            <div className="chatbot-suggestions">
                                {suggestions.map((value) => (
                                    <button type="button" key={value}
                                            onClick={() => void sendMessage(value)}>{value}</button>
                                ))}
                            </div>
                        )}
                        {loading && <div className="chatbot-loading" role="status">EverSprout AI đang trả lời...</div>}
                    </div>

                    <form className="chatbot-input-area" onSubmit={(event) => {
                        event.preventDefault();
                        void sendMessage(input);
                    }}>
                        <textarea
                            value={input}
                            onChange={(event) => setInput(event.target.value)}
                            onKeyDown={(event) => {
                                if (event.key === "Enter" && !event.shiftKey) {
                                    event.preventDefault();
                                    void sendMessage(input);
                                }
                            }}
                            placeholder="Nhập câu hỏi của bạn..."
                            aria-label="Câu hỏi cho EverSprout AI"
                            maxLength={500}
                            rows={2}
                        />
                        <button type="submit" className="chatbot-send" disabled={loading || input.trim().length < 2}
                                aria-label="Gửi tin nhắn">
                            <Send size={17}/>
                        </button>
                    </form>
                </section>
            ) : (
                <button type="button" className="chatbot-toggle" onClick={() => setIsOpen(true)}
                        aria-label="Mở chatbot">
                    <MessageCircle size={24}/>
                </button>
            )}
        </div>
    );
}
