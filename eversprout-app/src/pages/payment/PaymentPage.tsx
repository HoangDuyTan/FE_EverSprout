import { FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { CircleCheck } from "lucide-react";
import Header from "../../components/layout/Header";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import { CartItem, formatPrice, getCart, getCartItemPrice, saveCart } from "../../data/cart";
import { createOrder } from "../../service/orderService";
import RecipientForm, { RecipientInfo } from "./components/RecipientForm";
import ShippingSection, { ShippingType } from "./components/ShippingSection";
import PaymentMethodSection, { PaymentType } from "./components/PaymentMethodSection";
import OrderSummary from "./components/OrderSummary";
import "./tailwind.css";


export default function PaymentPage() {
    const navigate = useNavigate();

    const [items] = useState<CartItem[]>(getCart);

    const [recipient, setRecipient] = useState<RecipientInfo>({
        fullName: "",
        phone: "",
        email: "",
        city: "TP. Hồ Chí Minh",
        district: "Huyện Củ Chi",
        ward: "Xã Tân An Hội",
        address: "",
        note: ""
    });

    const [shipping, setShipping] = useState<ShippingType>("standard");
    const [payment, setPayment] = useState<PaymentType>("cod");
    const [couponInput, setCouponInput] = useState("MAMXANH10");
    const [appliedCoupon, setAppliedCoupon] = useState<string | null>("MAMXANH10");
    const [agreed, setAgreed] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [orderCode] = useState(() => "DH" + Math.floor(1000 + Math.random() * 9000));

    const subtotal = items.reduce((sum, item) => sum + getCartItemPrice(item) * item.quantity, 0);
    const discount = appliedCoupon ? Math.round(subtotal * 0.1) : 0;
    const shippingFee = shipping === "express" ? 35000 : 0;
    const total = subtotal - discount + shippingFee;

    const handleApplyCoupon = () => {
        const code = couponInput.trim().toUpperCase();
        if (code === "MAMXANH10" || code === "EVERSPROUT") {
            setAppliedCoupon(code);
        } else if (code) {
            alert("Mã giảm giá không hợp lệ!");
        }
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (submitting) {
            return;
        }
        if (!agreed) {
            alert("Vui lòng đồng ý điều khoản mua hàng trước khi đặt đơn!");
            return;
        }

        const userId = Number(localStorage.getItem("eversprout-user-id"));
        const isLoggedIn = localStorage.getItem("eversprout-logged-in") === "true";
        if (!isLoggedIn || !userId) {
            alert("Vui lòng đăng nhập trước khi đặt hàng!");
            navigate("/login");
            return;
        }

        setSubmitting(true);
        try {
            const now = new Date();
            const date = `${String(now.getDate()).padStart(2, "0")}/${String(now.getMonth() + 1).padStart(2, "0")}/${now.getFullYear()}`;
            await createOrder({
                userId,
                code: orderCode,
                date,
                status: "shipping",
                items: items.map((item) => ({
                    productId: item.product.id,
                    ...(item.variantId ? { variantId: item.variantId } : {}),
                    quantity: item.quantity
                })),
                total
            });
            saveCart([]);
            setSubmitted(true);
            window.scrollTo({ top: 0, behavior: "smooth" });
        } catch {
            alert("Không thể lưu đơn hàng lên server. Vui lòng thử lại.");
        } finally {
            setSubmitting(false);
        }
    };

    // xly cart Empty
    if (items.length === 0) {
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

                    {submitted ? (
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
                                        {payment === "cod" ? "Thanh toán khi nhận hàng (COD)" : "Chuyển khoản VietQR"}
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
                                    onClick={() => navigate("/products")}
                                    className="h-[42px] px-5 bg-[#197a35] hover:bg-[#0f5f27] text-white border-0 rounded-lg font-semibold text-[14px] transition cursor-pointer"
                                >
                                    Tiếp tục mua sắm
                                </button>
                                <button
                                    type="button"
                                    onClick={() => navigate("/")}
                                    className="h-[42px] px-5 bg-white hover:bg-[#f3f4f6] text-[#374151] border border-solid border-[#d1d5db] rounded-lg font-semibold text-[14px] transition cursor-pointer"
                                >
                                    Về trang chủ
                                </button>
                            </div>
                        </div>
                    ) : (
                        <form
                            onSubmit={handleSubmit}
                            className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_420px] xl:grid-cols-[minmax(0,1fr)_440px] gap-6 items-start"
                        >
                            <div className="flex flex-col gap-5 min-w-0">
                                <RecipientForm data={recipient} onChange={setRecipient} />
                                <ShippingSection selected={shipping} onSelect={setShipping} />
                                <PaymentMethodSection
                                    selected={payment}
                                    phone={recipient.phone}
                                    onSelect={setPayment}
                                />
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
                                onCouponInputChange={setCouponInput}
                                onApplyCoupon={handleApplyCoupon}
                                onRemoveCoupon={() => setAppliedCoupon(null)}
                                onToggleAgreed={setAgreed}
                            />
                        </form>
                    )}
                </div>
            </main>

            <Footer />
        </>
    );
}
