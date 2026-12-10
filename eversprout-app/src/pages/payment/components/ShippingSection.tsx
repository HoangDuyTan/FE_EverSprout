import { formatPrice } from "../../../data/cart";

export type ShippingType = "standard";

interface ShippingSectionProps {
    shippingFee: number;
}

export default function ShippingSection({ shippingFee }: ShippingSectionProps) {
    return (
        <section className="bg-white border border-solid border-[#e5e7eb] rounded-xl p-6">
            <h2 className="text-[17px] font-bold text-[#1f2937] mb-4">Phương thức vận chuyển</h2>
            <div className="h-px bg-[#e5e7eb] mb-5" />

            <div className="flex items-start gap-3 p-4 rounded-lg border border-solid border-[#197a35] bg-[#f8fbf8]">
                <input
                    type="radio"
                    name="shipping"
                    checked
                    readOnly
                    className="w-4 h-4 mt-0.5 shrink-0 accent-[#197a35]"
                />
                <div className="grow min-w-0">
                    <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[14.5px] text-[#1f2937]">
                            Giao tiêu chuẩn bọc cây chuyên dụng
                        </span>
                        <span className="font-bold text-[14px] text-[#197a35] shrink-0">
                            {shippingFee === 0 ? "Miễn phí" : formatPrice(shippingFee)}
                        </span>
                    </div>
                    <p className="text-[13px] text-[#6b7280] mt-1">
                        Phí vận chuyển mặc định 30.000đ/đơn (miễn phí đơn từ 300.000đ), giao từ 2-3 ngày làm việc.
                    </p>
                </div>
            </div>
        </section>
    );
}
