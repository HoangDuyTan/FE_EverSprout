export type ShippingType = "standard" | "express";

interface ShippingSectionProps {
    selected: ShippingType;
    onSelect: (value: ShippingType) => void;
}

export default function ShippingSection({ selected, onSelect }: ShippingSectionProps) {
    return (
        <section className="bg-white border border-solid border-[#e5e7eb] rounded-xl p-6">
            <h2 className="text-[17px] font-bold text-[#1f2937] mb-4">Phương thức vận chuyển</h2>
            <div className="h-px bg-[#e5e7eb] mb-5" />

            <div className="flex flex-col gap-3">
                <label
                    className={`flex items-start gap-3 p-4 rounded-lg border border-solid cursor-pointer transition ${
                        selected === "standard"
                            ? "border-[#197a35] bg-[#f8fbf8]"
                            : "border-[#e5e7eb] hover:border-[#cbd5e1] bg-white"
                    }`}
                >
                    <input
                        type="radio"
                        name="shipping"
                        checked={selected === "standard"}
                        onChange={() => onSelect("standard")}
                        className="w-4 h-4 mt-0.5 shrink-0 accent-[#197a35] cursor-pointer"
                    />
                    <div className="grow min-w-0">
                        <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[14.5px] text-[#1f2937]">
                                Giao tiêu chuẩn bọc cây chuyên dụng
                            </span>
                            <span className="font-bold text-[14px] text-[#197a35] shrink-0">Miễn phí</span>
                        </div>
                        <p className="text-[13px] text-[#6b7280] mt-1">
                            Đóng khung giữ ẩm bầu rễ, thời gian giao từ 2-3 ngày làm việc.
                        </p>
                    </div>
                </label>

                <label
                    className={`flex items-start gap-3 p-4 rounded-lg border border-solid cursor-pointer transition ${
                        selected === "express"
                            ? "border-[#197a35] bg-[#f8fbf8]"
                            : "border-[#e5e7eb] hover:border-[#cbd5e1] bg-white"
                    }`}
                >
                    <input
                        type="radio"
                        name="shipping"
                        checked={selected === "express"}
                        onChange={() => onSelect("express")}
                        className="w-4 h-4 mt-0.5 shrink-0 accent-[#197a35] cursor-pointer"
                    />
                    <div className="grow min-w-0">
                        <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[14.5px] text-[#1f2937]">
                                Giao hỏa tốc trong ngày
                            </span>
                            <span className="font-bold text-[14px] text-[#1f2937] shrink-0">35.000đ</span>
                        </div>
                        <p className="text-[13px] text-[#6b7280] mt-1">
                            Giao trực tiếp từ vườn Củ Chi trong 4-6 tiếng (nội thành TP.HCM).
                        </p>
                    </div>
                </label>
            </div>
        </section>
    );
}
