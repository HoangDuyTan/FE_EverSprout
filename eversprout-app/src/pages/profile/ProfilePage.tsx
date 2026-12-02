import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../../components/layout/Header";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import ProfileSidebar, { ProfileTab } from "./components/ProfileSidebar";
import ProfileInfoTab, { UserProfile } from "./components/ProfileInfoTab";
import AddressBookTab from "./components/AddressBookTab";
import OrdersTab from "./components/OrdersTab";
import ChangePasswordTab from "./components/ChangePasswordTab";
import "./tailwind.css";

const tabTitle: Record<ProfileTab, string> = {
    info: "Thông tin cá nhân",
    addresses: "Sổ địa chỉ",
    orders: "Đơn hàng của tôi",
    password: "Đổi mật khẩu"
};

export default function ProfilePage() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<ProfileTab>("info");
    const [profile, setProfile] = useState<UserProfile>({
        memberId: "ES-202601",
        joinedAt: "01/11/2026",
        fullName: "Nguyễn Văn An",
        phone: "0912 345 678",
        email: "nguyenvanan@gmail.com",
        birthday: "1998-05-15",
        gender: "male"
    });

    return (
        <>
            <Header />
            <Navbar />

            <main className="w-full bg-[#f5f8ff] pt-7 pb-20 -mb-[60px]">
                <div className="w-full max-w-[1440px] mx-auto px-5 sm:px-8">
                    <div className="pb-6">
                        <div className="flex items-center gap-1.5 text-[13px] text-[#6b7280] mb-1.5">
                            <Link to="/" className="text-[#6b7280] hover:text-[#197a35]">
                                Trang chủ
                            </Link>
                            <span>/</span>
                            <span>Tài khoản</span>
                            <span>/</span>
                            <span className="text-[#1f2937] font-medium">{tabTitle[activeTab]}</span>
                        </div>
                        <h1 className="text-[24px] font-bold text-[#1f2937]">Tài khoản của tôi</h1>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)] gap-6 items-start">
                        <ProfileSidebar
                            fullName={profile.fullName}
                            email={profile.email}
                            activeTab={activeTab}
                            onSelectTab={setActiveTab}
                            onLogout={() => navigate("/login")}
                        />

                        <div className="min-w-0">
                            {activeTab === "info" && (
                                <ProfileInfoTab profile={profile} onSave={setProfile} />
                            )}
                            {activeTab === "addresses" && <AddressBookTab />}
                            {activeTab === "orders" && <OrdersTab />}
                            {activeTab === "password" && <ChangePasswordTab />}
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </>
    );
}
