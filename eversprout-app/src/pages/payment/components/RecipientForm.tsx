import type { SavedAddress } from "../../../service/addressService";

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
    savedAddresses: SavedAddress[];
    selectedAddressId: number | "custom";
    onSelectAddress: (id: number | "custom") => void;
    onChange: (updated: RecipientInfo) => void;
}

const cities = ["TP. Hồ Chí Minh", "Hà Nội", "Tiền Giang", "Bến Tre", "Đồng Tháp", "Cần Thơ"];
const districts = ["Huyện Củ Chi", "Huyện Hóc Môn", "Quận 1", "Quận 12", "TP. Thủ Đức"];
const wards = ["Xã Tân An Hội", "Xã Phú Hòa Đông", "Thị trấn Củ Chi", "Phường Bến Nghé"];

export default function RecipientForm({
    data,
    savedAddresses,
    selectedAddressId,
    onSelectAddress,
    onChange
}: RecipientFormProps) {
    const inputClass =
        "w-full h-[42px] px-3.5 bg-white border border-solid border-[#d1d5db] rounded-lg text-[14px] text-[#1f2937] font-[inherit] focus:border-[#197a35] outline-none transition";

    const updateField = (field: keyof RecipientInfo, value: string) => {
        onChange({ ...data, [field]: value });
    };

    const showAddressForm = savedAddresses.length === 0 || selectedAddressId === "custom";

    return (
        <section className="bg-white border border-solid border-[#e5e7eb] rounded-xl p-6">
            <h2 className="text-[17px] font-bold text-[#1f2937] mb-1">Thông tin người nhận</h2>
            <div className="h-px bg-[#fff] mb-5" />

            {savedAddresses.length > 0 && (
                <div className="mb-5">
                    <span className="block text-[13px] font-semibold text-[#374151] mb-2.5">
                        Địa chỉ đã lưu
                    </span>
                    <div className="flex flex-col gap-2.5">
                        {savedAddresses.map((item) => {
                            const isSelected = selectedAddressId === item.id;
                            return (
                                <label
                                    key={item.id}
                                    className={`flex items-start gap-3 p-3.5 rounded-lg border border-solid cursor-pointer transition ${
                                        isSelected
                                            ? "border-[#197a35] bg-[#f8fbf8]"
                                            : "border-[#e5e7eb] hover:border-[#cbd5e1] bg-white"
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="saved-address"
                                        checked={isSelected}
                                        onChange={() => onSelectAddress(item.id)}
                                        className="w-4 h-4 mt-0.5 shrink-0 accent-[#197a35] cursor-pointer"
                                    />
                                    <div className="min-w-0 text-[13.5px]">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="font-semibold text-[#1f2937]">{item.receiver}</span>
                                            <span className="text-[#6b7280]">{item.phone}</span>
                                            {item.isDefault && (
                                                <span className="px-2 py-0.5 bg-[#e8f5e9] text-[#197a35] text-[11px] font-semibold rounded">
                                                    Mặc định
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-[13px] text-[#4b5563] mt-0.5">
                                            {item.street}, {item.ward}, {item.district}, {item.city}
                                        </p>
                                    </div>
                                </label>
                            );
                        })}

                        <label
                            className={`flex items-center gap-3 p-3.5 rounded-lg border border-solid cursor-pointer transition ${
                                selectedAddressId === "custom"
                                    ? "border-[#197a35] bg-[#f8fbf8]"
                                    : "border-[#e5e7eb] hover:border-[#cbd5e1] bg-white"
                            }`}
                        >
                            <input
                                type="radio"
                                name="saved-address"
                                checked={selectedAddressId === "custom"}
                                onChange={() => onSelectAddress("custom")}
                                className="w-4 h-4 shrink-0 accent-[#197a35] cursor-pointer"
                            />
                            <span className="text-[13.5px] font-medium text-[#1f2937]">
                                Nhập địa chỉ nhận hàng khác
                            </span>
                        </label>
                    </div>
                </div>
            )}

            <div className="flex flex-col gap-4">
                {showAddressForm && (
                    <>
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

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-[13px] font-semibold text-[#374151]">
                                    Tỉnh / Thành phố <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    list="payment-cities"
                                    value={data.city}
                                    onChange={(e) => updateField("city", e.target.value)}
                                    placeholder="TP. Hồ Chí Minh"
                                    className={inputClass}
                                />
                                <datalist id="payment-cities">
                                    {cities.map((item) => (
                                        <option key={item} value={item} />
                                    ))}
                                </datalist>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-[13px] font-semibold text-[#374151]">
                                    Quận / Huyện <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    list="payment-districts"
                                    value={data.district}
                                    onChange={(e) => updateField("district", e.target.value)}
                                    placeholder="Quận 1"
                                    className={inputClass}
                                />
                                <datalist id="payment-districts">
                                    {districts.map((item) => (
                                        <option key={item} value={item} />
                                    ))}
                                </datalist>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <label className="text-[13px] font-semibold text-[#374151]">
                                    Phường / Xã <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    list="payment-wards"
                                    value={data.ward}
                                    onChange={(e) => updateField("ward", e.target.value)}
                                    placeholder="Phường Bến Nghé"
                                    className={inputClass}
                                />
                                <datalist id="payment-wards">
                                    {wards.map((item) => (
                                        <option key={item} value={item} />
                                    ))}
                                </datalist>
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
                    </>
                )}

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
