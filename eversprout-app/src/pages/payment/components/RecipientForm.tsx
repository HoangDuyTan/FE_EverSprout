export interface RecipientInfo {
    fullName: string;
    phone: string;
    email: string;
    city: string;
    district: string;
    ward: string;
    address: string;
    note: string;
}

interface RecipientFormProps {
    data: RecipientInfo;
    onChange: (updated: RecipientInfo) => void;
}

const cities = ["TP. Hồ Chí Minh", "Hà Nội", "Tiền Giang", "Bến Tre", "Đồng Tháp", "Cần Thơ"];
const districts = ["Huyện Củ Chi", "Huyện Hóc Môn", "Quận 1", "Quận 12", "TP. Thủ Đức"];
const wards = ["Xã Tân An Hội", "Xã Phú Hòa Đông", "Thị trấn Củ Chi", "Phường Bến Nghé"];

export default function RecipientForm({ data, onChange }: RecipientFormProps) {
    const inputClass =
        "w-full h-[42px] px-3.5 bg-white border border-solid border-[#d1d5db] rounded-lg text-[14px] text-[#1f2937] font-[inherit] focus:border-[#197a35] outline-none transition";

    const updateField = (field: keyof RecipientInfo, value: string) => {
        onChange({ ...data, [field]: value });
    };

    return (
        <section className="bg-white border border-solid border-[#e5e7eb] rounded-xl p-6">
            <h2 className="text-[17px] font-bold text-[#1f2937] mb-1">Thông tin người nhận</h2>
            <p className="text-[13px] text-[#6b7280] mb-4">Nhập đầy đủ thông tin để nhà vườn giao cây tận nơi.</p>
            <div className="h-px bg-[#e5e7eb] mb-5" />

            <div className="flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-[13px] font-semibold text-[#374151]">
                            Họ và tên <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            required
                            value={data.fullName}
                            onChange={(e) => updateField("fullName", e.target.value)}
                            placeholder="Nguyễn Văn An"
                            className={inputClass}
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-[13px] font-semibold text-[#374151]">
                            Số điện thoại <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="tel"
                            required
                            value={data.phone}
                            onChange={(e) => updateField("phone", e.target.value)}
                            placeholder="0912 345 678"
                            className={inputClass}
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-semibold text-[#374151]">
                        Email <span className="text-[#9ca3af] font-normal">(không bắt buộc)</span>
                    </label>
                    <input
                        type="email"
                        value={data.email}
                        onChange={(e) => updateField("email", e.target.value)}
                        placeholder="example@gmail.com"
                        className={inputClass}
                    />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-[13px] font-semibold text-[#374151]">
                            Tỉnh / Thành phố <span className="text-red-500">*</span>
                        </label>
                        <select
                            value={data.city}
                            onChange={(e) => updateField("city", e.target.value)}
                            className={`${inputClass} cursor-pointer`}
                        >
                            {cities.map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-[13px] font-semibold text-[#374151]">
                            Quận / Huyện <span className="text-red-500">*</span>
                        </label>
                        <select
                            value={data.district}
                            onChange={(e) => updateField("district", e.target.value)}
                            className={`${inputClass} cursor-pointer`}
                        >
                            {districts.map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-[13px] font-semibold text-[#374151]">
                            Phường / Xã <span className="text-red-500">*</span>
                        </label>
                        <select
                            value={data.ward}
                            onChange={(e) => updateField("ward", e.target.value)}
                            className={`${inputClass} cursor-pointer`}
                        >
                            {wards.map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-semibold text-[#374151]">
                        Địa chỉ cụ thể <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        required
                        value={data.address}
                        onChange={(e) => updateField("address", e.target.value)}
                        placeholder="Số nhà, tên đường, ấp/khu phố..."
                        className={inputClass}
                    />
                </div>

                <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-semibold text-[#374151]">Ghi chú giao hàng</label>
                    <textarea
                        rows={3}
                        value={data.note}
                        onChange={(e) => updateField("note", e.target.value)}
                        placeholder="Giao giờ hành chính, gọi trước khi giao..."
                        className="w-full p-3.5 bg-white border border-solid border-[#d1d5db] rounded-lg text-[14px] text-[#1f2937] leading-relaxed font-[inherit] focus:border-[#197a35] outline-none transition resize-y"
                    />
                </div>
            </div>
        </section>
    );
}
