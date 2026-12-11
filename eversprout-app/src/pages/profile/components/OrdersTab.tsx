import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import type { Product } from "../../../data/products";
import { formatPrice } from "../../../data/cart";
import { getProducts } from "../../../service/productService";
import { cancelOrder, getOrdersByUserId, OrderRecord, OrderStatus } from "../../../service/orderService";

const statusLabel: Record<OrderRecord["status"], { text: string; className: string }> = {
    shipping: { text: "Đang giao", className: "bg-[#e0f2fe] text-[#0369a1]" },
    completed: { text: "Hoàn thành", className: "bg-[#dcfce7] text-[#15803d]" },
    cancelled: { text: "Đã hủy", className: "bg-[#fee2e2] text-[#b91c1c]" }
};

function isSameDayAsToday(dateStr: string): boolean {
    const parts = dateStr.trim().split("/");
    if (parts.length !== 3) return false;
    const day = Number(parts[0]);
    const month = Number(parts[1]);
    const year = Number(parts[2]);
    if (!day || !month || !year) return false;

    const now = new Date();
    return (
        day === now.getDate() &&
        month === now.getMonth() + 1 &&
        year === now.getFullYear()
    );
}

interface OrdersTabProps {
    initialOrderCode?: string | null;
}

export default function OrdersTab({ initialOrderCode }: OrdersTabProps) {
    const navigate = useNavigate();
    const userId = Number(localStorage.getItem("eversprout-user-id"));
    const isLoggedIn = localStorage.getItem("eversprout-logged-in") === "true";

    const [orders, setOrders] = useState<OrderRecord[]>([]);
    const [productsById, setProductsById] = useState<Map<number, Product>>(() => new Map());
    const [filter, setFilter] = useState<OrderStatus>("all");
    const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
    const [cancelling, setCancelling] = useState(false);
    const [cancelError, setCancelError] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!isLoggedIn || !userId) {
            setOrders([]);
            setError("Vui lòng đăng nhập để xem đơn hàng.");
            setLoading(false);
            return;
        }

        Promise.all([getOrdersByUserId(userId), getProducts()])
            .then(([orderData, productData]) => {
                const userOrders = orderData
                    .filter((order) => Number(order.userId) === userId)
                    .sort((a, b) => {
                        const [dayA, monthA, yearA] = a.date.split("/");
                        const [dayB, monthB, yearB] = b.date.split("/");

                        const dateA = new Date(
                            Number(yearA),
                            Number(monthA) - 1,
                            Number(dayA)
                        );

                        const dateB = new Date(
                            Number(yearB),
                            Number(monthB) - 1,
                            Number(dayB)
                        );

                        return dateB.getTime() - dateA.getTime();
                    });
                setOrders(userOrders);
                setProductsById(new Map(productData.map((product) => [product.id, product])));
                if (initialOrderCode) {
                    const targetOrder = userOrders.find((order) => order.code === initialOrderCode);
                    if (targetOrder) {
                        setSelectedOrder(targetOrder);
                    }
                }
            })
            .catch(() => {
                setError("Không tải được danh sách đơn hàng. Kiểm tra JSON Server.");
            })
            .finally(() => {
                setLoading(false);
            });
    }, [isLoggedIn, userId, initialOrderCode]);

    const handleCancelOrder = async (order: OrderRecord) => {
        if (order.status !== "shipping" || !isSameDayAsToday(order.date) || cancelling) {
            return;
        }

        setCancelling(true);
        setCancelError("");
        try {
            const updated = await cancelOrder(order.id);
            setOrders((prev) => prev.map((item) => (item.id === order.id ? updated : item)));
            setSelectedOrder(updated);
        } catch {
            setCancelError("Không thể hủy đơn hàng lúc này. Vui lòng thử lại.");
        } finally {
            setCancelling(false);
        }
    };

    const visibleOrders = orders.filter((order) => Number(order.userId) === userId);
    const filteredOrders =
        filter === "all" ? visibleOrders : visibleOrders.filter((order) => order.status === filter);

    const canCancelSelected =
        selectedOrder?.status === "shipping" && isSameDayAsToday(selectedOrder.date);

    const closeModal = () => {
        setSelectedOrder(null);
        if (initialOrderCode) {
            navigate("/profile?tab=orders", { replace: true });
        }
    };

    return (
        <section className="bg-white border border-solid border-[#e5e7eb] rounded-xl p-6">
            <h2 className="text-[18px] font-bold text-[#1f2937] mb-5">Đơn hàng của tôi</h2>
            <div className="h-px bg-[#e5e7eb] mb-5 mt-5" />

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
                                onClick={() => {
                                    setCancelError("");
                                    setSelectedOrder(order);
                                }}
                                className="border border-solid border-[#e5e7eb] hover:border-[#197a35] rounded-lg p-4 flex flex-col gap-3.5 cursor-pointer transition"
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
                                    {order.items.map((item) => {
                                        const product = productsById.get(item.productId);
                                        const variant = item.variantId
                                            ? product?.variants?.find((v) => v.id === item.variantId)
                                            : undefined;
                                        const unitPrice = variant?.price ?? product?.price ?? 0;
                                        const name = product?.name ?? `Sản phẩm #${item.productId}`;
                                        const image = product?.image ?? "";

                                        return (
                                            <div
                                                key={`${item.productId}-${item.variantId ?? "default"}`}
                                                className="flex items-center gap-3"
                                            >
                                                {image && (
                                                    <img
                                                        src={image}
                                                        alt={name}
                                                        className="w-12 h-12 rounded-lg object-cover border border-solid border-[#e5e7eb] shrink-0"
                                                    />
                                                )}
                                                <div className="grow min-w-0">
                                                    <h3 className="text-[14px] font-semibold text-[#1f2937] truncate">
                                                        {name}
                                                    </h3>
                                                    <span className="text-[12.5px] text-[#6b7280]">
                                                        {variant ? `${variant.name} · ` : ""}
                                                        Số lượng: {item.quantity}
                                                    </span>
                                                </div>
                                                <span className="text-[14px] font-semibold text-[#1f2937] shrink-0">
                                                    {formatPrice(unitPrice * item.quantity)}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className="h-px bg-[#e5e7eb]" />

                                <div className="flex items-center justify-between flex-wrap gap-3">
                                    <div className="text-[14px]">
                                        <span className="text-[#6b7280]">Tổng cộng: </span>
                                        <strong className="text-[15.5px] text-[#197a35]">{formatPrice(order.total)}</strong>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            navigate("/payment");
                                        }}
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

            {selectedOrder && (
                <div
                    onClick={closeModal}
                    className="fixed inset-0 z-[10000] bg-black/50 flex items-center justify-center p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white border border-solid border-[#e5e7eb] rounded-xl w-full max-w-[600px] max-h-[90vh] overflow-y-auto p-6"
                    >
                        <div className="flex items-start justify-between gap-4 mb-4">
                            <div>
                                <div className="flex items-center gap-2.5 flex-wrap">
                                    <h3 className="text-[18px] font-bold text-[#1f2937]">
                                        Chi tiết đơn #{selectedOrder.code}
                                    </h3>
                                    <span
                                        className={`px-2.5 py-0.5 rounded text-[12px] font-semibold ${
                                            statusLabel[selectedOrder.status].className
                                        }`}
                                    >
                                        {statusLabel[selectedOrder.status].text}
                                    </span>
                                </div>
                                <p className="text-[13px] text-[#6b7280] mt-1">
                                    Ngày đặt: {selectedOrder.date}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                className="w-8 h-8 rounded-lg border border-solid border-[#e5e7eb] bg-white hover:bg-[#f3f4f6] text-[#6b7280] flex items-center justify-center cursor-pointer shrink-0"
                                aria-label="Đóng"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <div className="h-px bg-[#e5e7eb] mb-4" />

                        <div className="flex flex-col gap-3.5 mb-4">
                            {selectedOrder.items.map((item) => {
                                const product = productsById.get(item.productId);
                                const variant = item.variantId
                                    ? product?.variants?.find((v) => v.id === item.variantId)
                                    : undefined;
                                const unitPrice = variant?.price ?? product?.price ?? 0;
                                const name = product?.name ?? `Sản phẩm #${item.productId}`;
                                const image = product?.image ?? "";

                                return (
                                    <div
                                        key={`${item.productId}-${item.variantId ?? "default"}`}
                                        className="flex items-start gap-3.5 p-3 bg-[#f8fafc] border border-solid border-[#e5e7eb] rounded-lg"
                                    >
                                        {image && (
                                            <img
                                                src={image}
                                                alt={name}
                                                className="w-16 h-16 rounded-lg object-cover border border-solid border-[#e5e7eb] shrink-0"
                                            />
                                        )}
                                        <div className="grow min-w-0">
                                            <h4 className="text-[14.5px] font-semibold text-[#1f2937]">
                                                {name}
                                            </h4>
                                            {product?.scientificName && (
                                                <p className="text-[12px] text-[#6b7280] italic mt-0.5">
                                                    {product.scientificName}
                                                </p>
                                            )}
                                            <p className="text-[12.5px] text-[#4b5563] mt-1">
                                                {variant ? `${variant.name} · ` : product?.propagation ? `${product.propagation} · ` : ""}
                                                Đơn giá: {formatPrice(unitPrice)} × {item.quantity}
                                            </p>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <span className="font-bold text-[14.5px] text-[#1f2937]">
                                                {formatPrice(unitPrice * item.quantity)}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="h-px bg-[#e5e7eb] mb-4" />

                        <div className="flex items-center justify-between mb-4">
                            <span className="font-semibold text-[15px] text-[#1f2937]">Tổng thanh toán</span>
                            <span className="font-bold text-[18px] text-[#197a35]">
                                {formatPrice(selectedOrder.total)}
                            </span>
                        </div>

                        {selectedOrder.status === "shipping" && (
                            <div
                                className={`mb-4 px-3.5 py-2.5 rounded-lg border border-solid text-[13px] ${
                                    canCancelSelected
                                        ? "bg-[#f8fbf8] border-[#c5e5cd] text-[#0f5f27]"
                                        : "bg-[#fffbeb] border-[#fde68a] text-[#b45309]"
                                }`}
                            >
                                {canCancelSelected
                                    ? "Đơn hàng đặt trong ngày hôm nay, bạn có thể hủy nếu cần."
                                    : "Đã hết thời gian được hủy (chỉ hỗ trợ hủy đơn trong ngày đặt hàng)."}
                            </div>
                        )}

                        {cancelError && (
                            <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-[#fef2f2] border border-solid border-[#fecaca] text-[#b91c1c] text-[13px]">
                                {cancelError}
                            </div>
                        )}

                        <div className="flex items-center justify-end gap-2.5 flex-wrap">
                            {selectedOrder.status === "shipping" && (
                                <button
                                    type="button"
                                    disabled={!canCancelSelected || cancelling}
                                    onClick={() => handleCancelOrder(selectedOrder)}
                                    className={`h-[38px] px-4 rounded-lg border border-solid text-[13px] font-semibold transition ${
                                        canCancelSelected && !cancelling
                                            ? "bg-white hover:bg-[#fef2f2] border-[#fecaca] text-[#dc2626] cursor-pointer"
                                            : "bg-[#f3f4f6] border-[#d1d5db] text-[#9ca3af] cursor-not-allowed"
                                    }`}
                                >
                                    {cancelling ? "Đang hủy..." : "Hủy đơn hàng"}
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => navigate("/payment")}
                                className="h-[38px] px-4 bg-[#197a35] hover:bg-[#0f5f27] text-white border-0 rounded-lg text-[13px] font-semibold transition cursor-pointer"
                            >
                                Mua lại
                            </button>
                            <button
                                type="button"
                                onClick={closeModal}
                                className="h-[38px] px-4 bg-white hover:bg-[#f3f4f6] text-[#374151] border border-solid border-[#d1d5db] rounded-lg text-[13px] font-semibold transition cursor-pointer"
                            >
                                Đóng
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
