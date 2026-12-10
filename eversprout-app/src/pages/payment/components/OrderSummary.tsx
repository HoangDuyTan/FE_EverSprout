import { formatPrice } from "../../../data/cart";
import type { ApiCartItem } from "../../../service/cartService";

interface OrderSummaryProps {
    items: ApiCartItem[];
    subtotal: number;
    discount: number;
    shippingFee: number;
    total: number;
    couponInput: string;
    appliedCoupon: string | null;
    agreed: boolean;
    submitting?: boolean;
    submitLabel?: string;
    onCouponInputChange: (value: string) => void;
    onApplyCoupon: () => void;
    onRemoveCoupon: () => void;
    onToggleAgreed: (checked: boolean) => void;
}

export default function OrderSummary({
    items,
    subtotal,
    discount,
    shippingFee,
    total,
    couponInput,
    appliedCoupon,
    agreed,
    submitting = false,
    submitLabel = "Đặt hàng",
    onCouponInputChange,
    onApplyCoupon,
    onRemoveCoupon,
    onToggleAgreed
}: OrderSummaryProps) {
    return (
        <aside className="lg:sticky lg:top-[150px] min-w-0">
            <div className="bg-white border border-solid border-[#e5e7eb] rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="font-bold text-[17px] text-[#1f2937]">Tóm tắt đơn hàng</h2>
                    <span className="text-[13px] text-[#6b7280]">{items.length} sản phẩm</span>
                </div>
                <div className="h-px bg-[#e5e7eb] mb-4" />

                <div className="flex flex-col gap-3.5">
                    {items.map((item) => {
                        const detail = item.variantName || item.product.propagation;
                        return (
                            <div key={item.id} className="flex items-center gap-3">
                                <img
                                    src={item.product.image}
                                    alt={item.product.name}
                                    className="w-14 h-14 rounded-lg object-cover border border-solid border-[#e5e7eb] shrink-0"
                                />

                                <div className="grow min-w-0">
                                    <h3 className="text-[14px] font-semibold text-[#1f2937] truncate">
                                        {item.product.name}
                                    </h3>
                                    <p className="text-[12.5px] text-[#6b7280] truncate mt-0.5">
                                        {detail} · SL: {item.quantity}
                                    </p>
                                </div>

                                <div className="text-right shrink-0">
                                    <span className="block font-semibold text-[14px] text-[#1f2937]">
                                        {formatPrice(item.unitPrice * item.quantity)}
                                    </span>
                                    <span className="block text-[12px] text-[#9ca3af] mt-0.5">
                                        {formatPrice(item.unitPrice)}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="my-4">
                    {appliedCoupon ? (
                        <div className="flex items-center justify-between gap-2 px-3 py-2.5 bg-[#f8fbf8] border border-solid border-[#c5e5cd] rounded-lg text-[13px]">
                            <div className="truncate">
                                <span className="font-semibold text-[#197a35]">{appliedCoupon}</span>
                                <span className="text-[#4b5563]"> (giảm 10%)</span>
                            </div>
                            <button
                                type="button"
                                onClick={onRemoveCoupon}
                                className="text-[12px] font-medium text-[#6b7280] hover:text-[#dc2626] bg-transparent border-0 p-0 cursor-pointer shrink-0"
                            >
                                Bỏ áp dụng
                            </button>
                        </div>
                    ) : (
                        <div className="flex gap-2">
                            <input
                                type="text"
                                placeholder="Nhập mã giảm giá (MAXANH10)"
                                value={couponInput}
                                onChange={(e) => onCouponInputChange(e.target.value)}
                                className="grow h-[40px] px-3 bg-white border border-solid border-[#d1d5db] rounded-lg text-[13px] uppercase focus:border-[#197a35] outline-none"
                            />
                            <button
                                type="button"
                                onClick={onApplyCoupon}
                                className="h-[40px] px-4 bg-[#197a35] hover:bg-[#0f5f27] text-white border-0 text-[13px] font-semibold rounded-lg shrink-0 transition cursor-pointer"
                            >
                                Áp dụng
                            </button>
                        </div>
                    )}
                </div>

                <div className="h-px bg-[#e5e7eb] mb-4" />

                <div className="flex flex-col gap-2.5 text-[14px]">
                    <div className="flex justify-between items-center text-[#4b5563]">
                        <span>Tạm tính</span>
                        <span className="font-semibold text-[#1f2937]">{formatPrice(subtotal)}</span>
                    </div>

                    <div className="flex justify-between items-center text-[#4b5563]">
                        <span>Giảm giá {appliedCoupon ? `(${appliedCoupon})` : ""}</span>
                        <span className="font-semibold text-[#197a35]">-{formatPrice(discount)}</span>
                    </div>

                    <div className="flex justify-between items-center text-[#4b5563]">
                        <span>Phí vận chuyển</span>
                        <span className="font-semibold text-[#1f2937]">
                            {shippingFee === 0 ? "Miễn phí" : formatPrice(shippingFee)}
                        </span>
                    </div>
                </div>

                <div className="h-px bg-[#e5e7eb] my-4" />

                <div className="flex justify-between items-baseline gap-3">
                    <span className="font-bold text-[15px] text-[#1f2937]">Tổng thanh toán</span>
                    <span className="text-[22px] font-bold text-[#197a35]">{formatPrice(total)}</span>
                </div>

                <label className="flex items-start gap-2.5 mt-4 text-[13px] leading-relaxed text-[#4b5563] cursor-pointer">
                    <input
                        type="checkbox"
                        checked={agreed}
                        onChange={(e) => onToggleAgreed(e.target.checked)}
                        className="w-4 h-4 mt-0.5 shrink-0 accent-[#197a35] cursor-pointer"
                    />
                    <span>Tôi đồng ý với điều khoản mua hàng và chính sách đổi trả của EverSprout.</span>
                </label>

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full h-[46px] mt-5 px-5 bg-[#197a35] hover:bg-[#0f5f27] text-white border-0 font-semibold text-[15px] rounded-lg transition cursor-pointer disabled:opacity-60"
                >
                    {submitting ? "Đang xử lý..." : `${submitLabel} (${formatPrice(total)})`}
                </button>
            </div>
        </aside>
    );
}
