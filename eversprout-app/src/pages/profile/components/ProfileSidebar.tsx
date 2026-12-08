import { Lock, LogOut, MapPin, Package, User } from "lucide-react";

export type ProfileTab = "info" | "addresses" | "orders" | "password";

interface ProfileSidebarProps {
    fullName: string;
    email: string;
    activeTab: ProfileTab;
    onSelectTab: (tab: ProfileTab) => void;
    onLogout: () => void;
}

const menuItems: { key: ProfileTab; label: string; icon: typeof User }[] = [
    { key: "info", label: "Thông tin cá nhân", icon: User },
    { key: "addresses", label: "Sổ địa chỉ", icon: MapPin },
    { key: "orders", label: "Đơn hàng của tôi", icon: Package },
    { key: "password", label: "Đổi mật khẩu", icon: Lock }
];

function getInitials(name: string) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "ES";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function ProfileSidebar({
    fullName,
    email,
    activeTab,
    onSelectTab,
    onLogout
}: ProfileSidebarProps) {
    return (
        <aside className="lg:sticky lg:top-[150px] bg-white border border-solid border-[#e5e7eb] rounded-xl p-5 flex flex-col gap-4">
            <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[#e8f5e9] text-[#197a35] font-bold text-[15px] flex items-center justify-center shrink-0">
                    {getInitials(fullName)}
                </div>
                <div className="min-w-0">
                    <h2 className="text-[15.5px] font-bold text-[#1f2937] truncate">{fullName}</h2>
                    <p className="text-[12.5px] text-[#6b7280] truncate mt-0.5">{email}</p>
                </div>
            </div>

            <div className="h-px bg-[#e5e7eb]" />

            <nav className="flex flex-col gap-1">
                {menuItems.map(({ key, label, icon: Icon }) => {
                    const isActive = activeTab === key;
                    return (
                        <button
                            key={key}
                            type="button"
                            onClick={() => onSelectTab(key)}
                            className={`w-full h-[40px] px-3 rounded-lg border-0 flex items-center gap-2.5 text-[14px] text-left transition cursor-pointer ${
                                isActive
                                    ? "bg-[#e8f5e9] text-[#197a35] font-semibold"
                                    : "bg-transparent text-[#4b5563] hover:bg-[#f3f4f6] hover:text-[#1f2937] font-medium"
                            }`}
                        >
                            <Icon size={17} className="shrink-0" />
                            <span>{label}</span>
                        </button>
                    );
                })}
            </nav>

            <div className="h-px bg-[#e5e7eb]" />

            <button
                type="button"
                onClick={onLogout}
                className="w-full h-[40px] px-3 rounded-lg border border-solid border-[#e5e7eb] bg-white hover:bg-[#fef2f2] hover:border-[#fecaca] text-[#dc2626] text-[13.5px] font-medium flex items-center justify-center gap-2 transition cursor-pointer"
            >
                <LogOut size={15} />
                <span>Đăng xuất</span>
            </button>
        </aside>
    );
}
