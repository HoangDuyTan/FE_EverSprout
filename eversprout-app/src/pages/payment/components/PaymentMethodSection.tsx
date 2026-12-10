export type PaymentType = "cod" | "vnpay";

interface PaymentMethodSectionProps {
    selected: PaymentType;
    onSelect: (value: PaymentType) => void;
}

export default function PaymentMethodSection({ selected, onSelect }: PaymentMethodSectionProps) {
    return (
        <section className="bg-white border border-solid border-[#e5e7eb] rounded-xl p-6">
            <h2 className="text-[17px] font-bold text-[#1f2937] mb-4">Phương thức thanh toán</h2>
            <div className="h-px bg-[#e5e7eb] mb-5" />

            <div className="flex flex-col gap-3">
                <label
                    className={`flex items-start gap-3 p-4 rounded-lg border border-solid cursor-pointer transition ${
                        selected === "cod"
                            ? "border-[#197a35] bg-[#f8fbf8]"
                            : "border-[#e5e7eb] hover:border-[#cbd5e1] bg-white"
                    }`}
                >
                    <input
                        type="radio"
                        name="payment"
                        checked={selected === "cod"}
                        onChange={() => onSelect("cod")}
                        className="w-4 h-4 mt-0.5 shrink-0 accent-[#197a35] cursor-pointer"
                    />
                    <div className="grow min-w-0">
                        <span className="block font-semibold text-[14.5px] text-[#1f2937]">
                            Thanh toán khi nhận hàng (COD)
                        </span>
                        <p className="text-[13px] text-[#6b7280] mt-1">
                            Kiểm tra cây khi nhận hàng rồi thanh toán trực tiếp cho nhân viên giao hàng.
                        </p>
                    </div>
                </label>

                <label
                    className={`flex items-start gap-3 p-4 rounded-lg border border-solid cursor-pointer transition ${
                        selected === "vnpay"
                            ? "border-[#197a35] bg-[#f8fbf8]"
                            : "border-[#e5e7eb] hover:border-[#cbd5e1] bg-white"
                    }`}
                >
                    <input
                        type="radio"
                        name="payment"
                        checked={selected === "vnpay"}
                        onChange={() => onSelect("vnpay")}
                        className="w-4 h-4 mt-0.5 shrink-0 accent-[#197a35] cursor-pointer"
                    />
                    <div className="grow min-w-0">
                        <span className="block font-semibold text-[14.5px] text-[#1f2937]">
                            Thanh toán VNPAY
                        </span>
                        <p className="text-[13px] text-[#6b7280] mt-1">
                            Thanh toán bằng thẻ ATM nội địa qua cổng VNPAY.
                        </p>
                    </div>
                </label>
            </div>
        </section>
    );
}
