import { FormEvent, useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { CircleCheck } from "lucide-react";
import Header from "../../components/layout/Header";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import { formatPrice } from "../../data/cart";
import { ApiCartItem, clearCartItems, getCartItems, getCartUserId } from "../../service/cartService";
import { getUserById } from "../../service/userService";
import { getAddresses, SavedAddress } from "../../service/addressService";
import { createOrder } from "../../service/orderService";
import { calculateCart, COUPON_CODE } from "../../utils/cartCalculations";
import RecipientForm, { RecipientInfo } from "./components/RecipientForm";
import ShippingSection, { ShippingType } from "./components/ShippingSection";
import PaymentMethodSection, { PaymentType } from "./components/PaymentMethodSection";
import OrderSummary from "./components/OrderSummary";
import VnpaySandboxModal from "./components/VnpaySandboxModal";
import "./tailwind.css";

export default function PaymentPage() {
    const navigate = useNavigate();

    const [items, setItems] = useState<ApiCartItem[]>([]);
    const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
    const [selectedAddressId, setSelectedAddressId] = useState<number | "custom">("custom");
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");

    const [recipient, setRecipient] = useState<RecipientInfo>({
        fullName: "",
        phone: "",
        email: "",
        city: "TP. Hồ Chí Minh",
        district: "",
        ward: "",
        address: "",
        note: ""
    });

    const [shipping, setShipping] = useState<ShippingType>("standard");
    const [payment, setPayment] = useState<PaymentType>("cod");
    const [couponInput, setCouponInput] = useState("");
    const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
    const [agreed, setAgreed] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [showVnpayModal, setShowVnpayModal] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [orderCode] = useState(() => "DH" + Math.floor(1000 + Math.random() * 9000));

    useEffect(() => {
        let active = true;
        let userId: number;

        try {
            userId = getCartUserId();
        } catch {
            navigate("/login", { replace: true });
            return;
        }

        Promise.all([getCartItems(), getUserById(userId), getAddresses(userId)])
            .then(([cartItems, user, addresses]) => {
                if (!active) return;

                setItems(cartItems);
                setSavedAddresses(addresses);

                const defaultAddr = addresses.find((a) => a.isDefault) ?? addresses[0];
                if (defaultAddr) {
                    setSelectedAddressId(defaultAddr.id);
                    setRecipient({
                        fullName: defaultAddr.receiver,
                        phone: defaultAddr.phone,
                        email: user.email || "",
                        city: defaultAddr.city,
                        district: defaultAddr.district,
                        ward: defaultAddr.ward,
                        address: defaultAddr.street,
                        note: ""
                    });
                } else {
                    setSelectedAddressId("custom");
                    setRecipient((prev) => ({
                        ...prev,
                        fullName: user.fullName || "",
                        phone: user.phone || "",
                        email: user.email || ""
                    }));
                }
            })
            .catch(() => {
                if (active) {
                    setLoadError("Không tải được dữ liệu thanh toán. Vui lòng kiểm tra JSON Server.");
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [navigate]);

    const handleSelectAddress = (id: number | "custom") => {
        setSelectedAddressId(id);
        if (id === "custom") {
            setRecipient((prev) => ({
                ...prev,
                city: "",
                district: "",
                ward: "",
                address: ""
            }));
            return;
        }

        const found = savedAddresses.find((a) => a.id === id);
        if (found) {
            setRecipient((prev) => ({
                ...prev,
                fullName: found.receiver,
                phone: found.phone,
                city: found.city,
                district: found.district,
                ward: found.ward,
                address: found.street
            }));
        }
    };

    const { subtotal, shipping: baseShipping, discount } = calculateCart(items, Boolean(appliedCoupon));
    const shippingFee = shipping === "express" ? 35000 : baseShipping;
    const total = Math.max(0, subtotal - discount + shippingFee);

    const handleApplyCoupon = () => {
        const code = couponInput.trim().toUpperCase();
        if (code === COUPON_CODE || code === "MAMXANH10" || code === "EVERSPROUT") {
            setAppliedCoupon(code);
        } else if (code) {
            alert("Mã giảm giá không hợp lệ!");
        }
    };

    const finalizeOrder = async (method: PaymentType) => {
        if (submitting) return;

        let userId: number;
        try {
            userId = getCartUserId();
        } catch {
            navigate("/login");
            return;
        }

        setSubmitting(true);
        try {
            const now = new Date();
            const date = `${String(now.getDate()).padStart(2, "0")}/${String(now.getMonth() + 1).padStart(2, "0")}/${now.getFullYear()}`;
            const fullAddress = `${recipient.address}, ${recipient.ward}, ${recipient.district}, ${recipient.city}`;

            await createOrder({
                userId,
                code: orderCode,
                date,
                status: "shipping",
                paymentMethod: method,
                paymentStatus: method === "vnpay" ? "paid" : "pending",
                shippingMethod: shipping,
                recipient: {
                    fullName: recipient.fullName.trim(),
                    phone: recipient.phone.trim(),
                    email: recipient.email.trim(),
                    address: fullAddress,
                    note: recipient.note.trim()
                },
                items: items.map((item) => ({
                    productId: item.productId,
                    ...(item.variantId ? { variantId: item.variantId } : {}),
                    quantity: item.quantity
                })),
                total
            });

            await clearCartItems();
            setShowVnpayModal(false);
            setSubmitted(true);
            window.scrollTo({ top: 0, behavior: "smooth" });
        } catch {
            alert("Không thể lưu đơn hàng lên server. Vui lòng thử lại.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        if (submitting) return;
        if (!agreed) {
            alert("Vui lòng đồng ý điều khoản mua hàng trước khi đặt đơn!");
            return;
        }

        if (payment === "vnpay") {
            setShowVnpayModal(true);
            return;
        }

        void finalizeOrder("cod");
    };

    if (!loading && !loadError && items.length === 0 && !submitted) {
        return <Navigate to="/cart" replace />;
    }

    return (
        <>
            <Header />
            <Navbar />

            <main className="w-full bg-[#f5f8ff] pt-7 pb-20 -mb-[60px]">
                <div className="w-full max-w-[1440px] mx-auto px-5 sm:px-8">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6">
                        <div>
                            <div className="flex items-center gap-1.5 text-[13px] text-[#6b7280] mb-1.5">
                                <Link to="/" className="text-[#6b7280] hover:text-[#197a35]">
                                    Trang chủ
                                </Link>
                                <span>/</span>
                                <Link to="/cart" className="text-[#6b7280] hover:text-[#197a35]">
                                    Giỏ hàng
                                </Link>
                                <span>/</span>
                                <span className="text-[#1f2937] font-medium">Thanh toán</span>
                            </div>
                            <h1 className="text-[24px] font-bold text-[#1f2937]">Thanh toán đơn hàng</h1>
                        </div>

                        <div className="flex items-center gap-2 text-[13px] text-[#6b7280]">
                            <Link to="/cart" className="text-[#6b7280] hover:text-[#197a35]">
                                1. Giỏ hàng
                            </Link>
                            <span>/</span>
                            <span className={!submitted ? "text-[#197a35] font-semibold" : "text-[#6b7280]"}>
                                2. Thanh toán
                            </span>
                            <span>/</span>
                            <span className={submitted ? "text-[#197a35] font-semibold" : "text-[#9ca3af]"}>
                                3. Hoàn tất
                            </span>
                        </div>
                    </div>

                    {loading ? (
                        <div className="bg-white border border-solid border-[#e5e7eb] rounded-xl p-10 text-center text-[#6b7280] text-[14px]">
                            Đang tải thông tin thanh toán...
                        </div>
                    ) : loadError ? (
                        <div className="bg-white border border-solid border-[#e5e7eb] rounded-xl p-10 text-center">
                            <p className="text-[#b91c1c] text-[14px] mb-4">{loadError}</p>
                            <button
                                type="button"
                                onClick={() => navigate("/cart")}
                                className="h-[40px] px-5 bg-[#197a35] text-white border-0 rounded-lg text-[14px] font-semibold cursor-pointer"
                            >
                                Quay lại giỏ hàng
                            </button>
                        </div>
                    ) : submitted ? (
                        <div className="bg-white border border-solid border-[#e5e7eb] rounded-xl p-8 max-w-[580px] mx-auto text-center">
                            <div className="w-14 h-14 bg-[#e8f5e9] text-[#197a35] rounded-full flex items-center justify-center mx-auto mb-4">
                                <CircleCheck size={32} />
                            </div>
                            <h2 className="text-[22px] font-bold text-[#1f2937] mb-2">Đặt hàng thành công</h2>
                            <p className="text-[#6b7280] text-[14px] leading-relaxed mb-6">
                                Cảm ơn <strong>{recipient.fullName}</strong> đã đặt hàng tại EverSprout. Mã đơn hàng của bạn là{" "}
                                <span className="font-mono font-bold text-[#197a35]">#{orderCode}</span>.
                            </p>

                            <div className="bg-[#f8fafc] border border-solid border-[#e5e7eb] rounded-lg p-4 text-left text-[13.5px] mb-6 flex flex-col gap-2.5">
                                <div className="flex justify-between gap-4">
                                    <span className="text-[#6b7280] shrink-0">Người nhận</span>
                                    <span className="font-semibold text-[#1f2937] text-right">
                                        {recipient.fullName} ({recipient.phone})
                                    </span>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <span className="text-[#6b7280] shrink-0">Địa chỉ giao</span>
                                    <span className="font-medium text-[#1f2937] text-right">
                                        {recipient.address}, {recipient.ward}, {recipient.district}, {recipient.city}
                                    </span>
                                </div>
                                <div className="flex justify-between gap-4">
                                    <span className="text-[#6b7280] shrink-0">Thanh toán</span>
                                    <span className="font-medium text-[#1f2937] text-right">
                                        {payment === "cod"
                                            ? "Thanh toán khi nhận hàng (COD)"
                                            : "VNPAY Sandbox (Đã thanh toán)"}
                                    </span>
                                </div>
                                <div className="h-px bg-[#e5e7eb] my-1" />
                                <div className="flex justify-between items-center">
                                    <span className="font-bold text-[#1f2937]">Tổng thanh toán</span>
                                    <span className="font-bold text-[#197a35] text-[17px]">{formatPrice(total)}</span>
                                </div>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-3 justify-center">
                                <button
                                    type="button"
                                    onClick={() => navigate(`/profile?tab=orders&order=${orderCode}`)}
                                    className="h-[42px] px-5 bg-[#197a35] hover:bg-[#0f5f27] text-white border-0 rounded-lg font-semibold text-[14px] transition cursor-pointer"
                                >
                                    Xem chi tiết đơn hàng
                                </button>
                                <button
                                    type="button"
                                    onClick={() => navigate("/products")}
                                    className="h-[42px] px-5 bg-white hover:bg-[#f3f4f6] text-[#374151] border border-solid border-[#d1d5db] rounded-lg font-semibold text-[14px] transition cursor-pointer"
                                >
                                    Tiếp tục mua sắm
                                </button>
                            </div>
                        </div>
                    ) : (
                        <form
                            onSubmit={handleSubmit}
                            className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_420px] xl:grid-cols-[minmax(0,1fr)_440px] gap-6 items-start"
                        >
                            <div className="flex flex-col gap-5 min-w-0">
                                <RecipientForm
                                    data={recipient}
                                    savedAddresses={savedAddresses}
                                    selectedAddressId={selectedAddressId}
                                    onSelectAddress={handleSelectAddress}
                                    onChange={setRecipient}
                                />
                                <ShippingSection selected={shipping} onSelect={setShipping} />
                                <PaymentMethodSection selected={payment} onSelect={setPayment} />
                            </div>

                            <OrderSummary
                                items={items}
                                subtotal={subtotal}
                                discount={discount}
                                shippingFee={shippingFee}
                                total={total}
                                couponInput={couponInput}
                                appliedCoupon={appliedCoupon}
                                agreed={agreed}
                                submitting={submitting}
                                submitLabel={payment === "vnpay" ? "Thanh toán qua VNPAY" : "Đặt hàng"}
                                onCouponInputChange={setCouponInput}
                                onApplyCoupon={handleApplyCoupon}
                                onRemoveCoupon={() => setAppliedCoupon(null)}
                                onToggleAgreed={setAgreed}
                            />
                        </form>
                    )}
                </div>
            </main>

            {showVnpayModal && (
                <VnpaySandboxModal
                    orderCode={orderCode}
                    amount={total}
                    processing={submitting}
                    onConfirm={() => void finalizeOrder("vnpay")}
                    onCancel={() => {
                        if (!submitting) setShowVnpayModal(false);
                    }}
                />
            )}

            <Footer />
        </>
    );
}
