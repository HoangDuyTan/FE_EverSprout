import { FormEvent, useState } from "react";
import { X } from "lucide-react";
import { formatPrice } from "../../../data/cart";

interface VnpaySandboxModalProps {
    orderCode: string;
    amount: number;
    processing: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

const sandboxBanks = [
    { code: "NCB", name: "NCB - Ngân hàng TMCP Quốc Dân" },
    { code: "VCB", name: "Vietcombank" },
    { code: "TCB", name: "Techcombank" },
    { code: "MB", name: "MB Bank" }
];

export default function VnpaySandboxModal({
    orderCode,
    amount,
    processing,
    onConfirm,
    onCancel
}: VnpaySandboxModalProps) {
    const [bankCode, setBankCode] = useState("NCB");
    const [cardNumber, setCardNumber] = useState("9704198526191432198");
    const [cardHolder, setCardHolder] = useState("NGUYEN VAN A");
    const [issueDate, setIssueDate] = useState("07/15");
    const [otp, setOtp] = useState("123456");
    const [error, setError] = useState("");

    const inputClass =
        "w-full h-[40px] px-3 bg-white border border-solid border-[#d1d5db] rounded-lg text-[13.5px] text-[#1f2937] font-[inherit] focus:border-[#005baa] outline-none";

    const handlePay = (e: FormEvent) => {
        e.preventDefault();
        setError("");

        if (!cardNumber.trim() || !cardHolder.trim() || !issueDate.trim()) {
            setError("Vui lòng nhập đầy đủ thông tin thẻ test VNPAY.");
            return;
        }
        if (otp.trim() !== "123456") {
            setError("Mã OTP test VNPAY Sandbox là 123456.");
            return;
        }

        onConfirm();
    };

    return (
        <div
            onClick={onCancel}
            className="fixed inset-0 z-[10000] bg-black/50 flex items-center justify-center p-4"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="bg-white border border-solid border-[#e5e7eb] rounded-xl w-full max-w-[480px] overflow-hidden"
            >
                <div className="px-6 py-4 bg-[#005baa] text-white flex items-center justify-between">
                    <div>
                        <span className="text-[16px] font-bold tracking-wide">VNPAY SANDBOX</span>
                        <p className="text-[12px] text-white/80 mt-0.5">
                            Cổng thanh toán thử nghiệm
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={processing}
                        className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white border-0 flex items-center justify-center cursor-pointer"
                        aria-label="Đóng"
                    >
                        <X size={16} />
                    </button>
                </div>

                <form onSubmit={handlePay} className="p-6 flex flex-col gap-4">
                    <div className="p-3.5 bg-[#f8fafc] border border-solid border-[#e5e7eb] rounded-lg text-[13.5px] flex flex-col gap-1.5">
                        <div className="flex justify-between">
                            <span className="text-[#6b7280]">Mã giao dịch</span>
                            <span className="font-mono font-semibold text-[#1f2937]">{orderCode}</span>
                        </div>
                        <div className="flex justify-between items-baseline">
                            <span className="text-[#6b7280]">Số tiền thanh toán</span>
                            <span className="font-bold text-[17px] text-[#005baa]">{formatPrice(amount)}</span>
                        </div>
                    </div>

                    {error && (
                        <div className="px-3.5 py-2.5 rounded-lg bg-[#fef2f2] border border-solid border-[#fecaca] text-[#b91c1c] text-[13px]">
                            {error}
                        </div>
                    )}

                    <div className="flex flex-col gap-1.5">
                        <label className="text-[13px] font-semibold text-[#374151]">Ngân hàng</label>
                        <select
                            value={bankCode}
                            onChange={(e) => setBankCode(e.target.value)}
                            className={`${inputClass} cursor-pointer`}
                        >
                            {sandboxBanks.map((bank) => (
                                <option key={bank.code} value={bank.code}>
                                    {bank.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-[13px] font-semibold text-[#374151]">Số thẻ</label>
                        <input
                            type="text"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            className={`${inputClass} font-mono`}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-[13px] font-semibold text-[#374151]">Tên chủ thẻ</label>
                            <input
                                type="text"
                                value={cardHolder}
                                onChange={(e) => setCardHolder(e.target.value)}
                                className={inputClass}
                            />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label className="text-[13px] font-semibold text-[#374151]">Ngày phát hành</label>
                            <input
                                type="text"
                                value={issueDate}
                                onChange={(e) => setIssueDate(e.target.value)}
                                className={inputClass}
                            />
                        </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-[13px] font-semibold text-[#374151]">
                            Mã OTP <span className="text-[#9ca3af] font-normal">(mặc định: 123456)</span>
                        </label>
                        <input
                            type="text"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            className={`${inputClass} font-mono`}
                        />
                    </div>

                    <div className="flex gap-3 pt-1">
                        <button
                            type="button"
                            onClick={onCancel}
                            disabled={processing}
                            className="flex-1 h-[42px] bg-white hover:bg-[#f3f4f6] text-[#374151] border border-solid border-[#d1d5db] rounded-lg font-semibold text-[14px] cursor-pointer"
                        >
                            Hủy giao dịch
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="flex-1 h-[42px] bg-[#005baa] hover:bg-[#004687] text-white border-0 rounded-lg font-semibold text-[14px] cursor-pointer disabled:opacity-60"
                        >
                            {processing ? "Đang xử lý..." : "Xác nhận thanh toán"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
