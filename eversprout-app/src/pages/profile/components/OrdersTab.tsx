import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Product } from "../../../data/products";
import { getProducts } from "../../../service/productService";
import { formatPrice } from "../../../data/cart";

type OrderStatus = "all" | "shipping" | "completed" | "cancelled";

interface OrderRecord {
    code: string;
    date: string;
    status: Exclude<OrderStatus, "all">;
    items: {
        name: string;
        image: string;
        quantity: number;
        price: number;
    }[];
    total: number;
}

function createSampleOrders(products: Product[]): OrderRecord[] {
    if (products.length < 4) {
        return [];
    }

    return [
        {
            code: "DH2401",
            date: "26/11/2026",
            status: "shipping",
            items: [
                { name: products[0].name, image: products[0].image, quantity: 2, price: products[0].price },
                { name: products[1].name, image: products[1].image, quantity: 1, price: products[1].price }
            ],
            total: products[0].price * 2 + products[1].price
        },
        {
            code: "DH2389",
            date: "19/11/2026",
            status: "completed",
            items: [
                { name: products[2].name, image: products[2].image, quantity: 3, price: products[2].price }
            ],
            total: products[2].price * 3
        },
        {
            code: "DH2350",
            date: "10/11/2026",
            status: "cancelled",
            items: [
                { name: products[3].name, image: products[3].image, quantity: 1, price: products[3].price }
            ],
            total: products[3].price
        }
    ];
}

const statusLabel: Record<OrderRecord["status"], { text: string; className: string }> = {
    shipping: { text: "Đang giao", className: "bg-[#e0f2fe] text-[#0369a1]" },
    completed: { text: "Hoàn thành", className: "bg-[#dcfce7] text-[#15803d]" },
    cancelled: { text: "Đã hủy", className: "bg-[#fee2e2] text-[#b91c1c]" }
};

export default function OrdersTab() {
    const navigate = useNavigate();

    const [products, setProducts] = useState<Product[]>([]);
    const [filter, setFilter] = useState<OrderStatus>("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        getProducts()
            .then((data) => {
                setProducts(data);
            })
            .catch(() => {
                setError("Không tải được dữ liệu sản phẩm.");
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    const sampleOrders = createSampleOrders(products);
    const filteredOrders =
        filter === "all" ? sampleOrders : sampleOrders.filter((order) => order.status === filter);

    return (
        <section className="bg-white border border-solid border-[#e5e7eb] rounded-xl p-6">
            <h2 className="text-[18px] font-bold text-[#1f2937]">Đơn hàng của tôi</h2>
            <p className="text-[13px] text-[#6b7280] mt-1 mb-4">
                Theo dõi trạng thái đơn hàng và lịch sử mua cây giống.
            </p>
            <div className="h-px bg-[#e5e7eb] mb-5" />

            <div className="flex items-center gap-2 flex-wrap mb-5">
                {[
                    { key: "all", label: "Tất cả" },
                    { key: "shipping", label: "Đang giao" },
                    { key: "completed", label: "Hoàn thành" },
                    { key: "cancelled", label: "Đã hủy" }
                ].map((tab) => (
                    <button
                        key={tab.key}
                        type="button"
                        onClick={() => setFilter(tab.key as OrderStatus)}
                        className={`h-[36px] px-3.5 rounded-lg border border-solid text-[13px] font-medium transition cursor-pointer ${
                            filter === tab.key
                                ? "bg-[#197a35] border-[#197a35] text-white"
                                : "bg-white border-[#d1d5db] text-[#4b5563] hover:border-[#197a35] hover:text-[#197a35]"
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="py-10 text-center text-[#6b7280] text-[14px]">
                    Đang tải đơn hàng...
                </div>
            ) : error ? (
                <div className="py-10 text-center text-[#b91c1c] text-[14px]">{error}</div>
            ) : filteredOrders.length === 0 ? (
                <div className="py-10 text-center text-[#6b7280] text-[14px]">
                    Chưa có đơn hàng nào ở trạng thái này.
                </div>
            ) : (
                <div className="flex flex-col gap-4">
                    {filteredOrders.map((order) => {
                        const badge = statusLabel[order.status];
                        return (
                            <div
                                key={order.code}
                                className="border border-solid border-[#e5e7eb] rounded-lg p-4 flex flex-col gap-3.5"
                            >
                                <div className="flex items-center justify-between flex-wrap gap-2">
                                    <div className="flex items-center gap-3 text-[13px]">
                                        <span className="font-mono font-bold text-[#1f2937]">#{order.code}</span>
                                        <span className="text-[#6b7280]">{order.date}</span>
                                    </div>
                                    <span className={`px-2.5 py-0.5 rounded text-[12px] font-semibold ${badge.className}`}>
                                        {badge.text}
                                    </span>
                                </div>

                                <div className="h-px bg-[#e5e7eb]" />

                                <div className="flex flex-col gap-3">
                                    {order.items.map((item) => (
                                        <div key={item.name} className="flex items-center gap-3">
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                className="w-12 h-12 rounded-lg object-cover border border-solid border-[#e5e7eb] shrink-0"
                                            />
                                            <div className="grow min-w-0">
                                                <h3 className="text-[14px] font-semibold text-[#1f2937] truncate">
                                                    {item.name}
                                                </h3>
                                                <span className="text-[12.5px] text-[#6b7280]">
                                                    Số lượng: {item.quantity}
                                                </span>
                                            </div>
                                            <span className="text-[14px] font-semibold text-[#1f2937] shrink-0">
                                                {formatPrice(item.price * item.quantity)}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                <div className="h-px bg-[#e5e7eb]" />

                                <div className="flex items-center justify-between flex-wrap gap-3">
                                    <div className="text-[14px]">
                                        <span className="text-[#6b7280]">Tổng cộng: </span>
                                        <strong className="text-[15.5px] text-[#197a35]">{formatPrice(order.total)}</strong>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => navigate("/payment")}
                                        className="h-[36px] px-4 bg-[#e8f5e9] hover:bg-[#197a35] text-[#197a35] hover:text-white border-0 rounded-lg text-[13px] font-semibold transition cursor-pointer"
                                    >
                                        Mua lại
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
