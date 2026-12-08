import { useState } from "react";
import { Check, Copy } from "lucide-react";

export type PaymentType = "cod" | "bank";

interface PaymentMethodSectionProps {
    selected: PaymentType;
    phone: string;
    onSelect: (value: PaymentType) => void;
}

export default function PaymentMethodSection({ selected, phone, onSelect }: PaymentMethodSectionProps) {
    const [copied, setCopied] = useState(false);

    const copyAccountNumber = (account: string) => {
        navigator.clipboard.writeText(account);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const transferNote = phone.trim() ? `ESP ${phone.replace(/\s+/g, "")}` : "ESP + SĐT đặt hàng";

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
                        selected === "bank"
                            ? "border-[#197a35] bg-[#f8fbf8]"
                            : "border-[#e5e7eb] hover:border-[#cbd5e1] bg-white"
                    }`}
                >
                    <input
                        type="radio"
                        name="payment"
                        checked={selected === "bank"}
                        onChange={() => onSelect("bank")}
                        className="w-4 h-4 mt-0.5 shrink-0 accent-[#197a35] cursor-pointer"
                    />
                    <div className="grow min-w-0">
                        <span className="block font-semibold text-[14.5px] text-[#1f2937]">
                            Chuyển khoản ngân hàng (VietQR)
                        </span>
                        <p className="text-[13px] text-[#6b7280] mt-1">
                            Chuyển khoản qua tài khoản ngân hàng theo thông tin bên dưới.
                        </p>

                        {selected === "bank" && (
                            <div className="mt-3.5 p-3.5 bg-white border border-solid border-[#d1d5db] rounded-lg text-[13px] flex flex-col gap-2">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[#6b7280]">Ngân hàng:</span>
                                    <span className="font-semibold text-[#1f2937]">MB Bank</span>
                                </div>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[#6b7280]">Số tài khoản:</span>
                                    <div className="flex items-center gap-2 font-mono font-bold text-[#1f2937]">
                                        <span>0912345678</span>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                copyAccountNumber("0912345678");
                                            }}
                                            className="text-[#197a35] hover:text-[#0f5f27] bg-transparent border-0 p-1 flex items-center cursor-pointer"
                                            title="Sao chép số tài khoản"
                                        >
                                            {copied ? <Check size={14} /> : <Copy size={14} />}
                                        </button>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[#6b7280]">Chủ tài khoản:</span>
                                    <span className="font-semibold text-[#1f2937]">EVERSPROUT</span>
                                </div>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[#6b7280]">Nội dung CK:</span>
                                    <span className="font-mono font-bold text-[#197a35]">{transferNote}</span>
                                </div>
                            </div>
                        )}
                    </div>
                </label>
            </div>
        </section>
    );
}
