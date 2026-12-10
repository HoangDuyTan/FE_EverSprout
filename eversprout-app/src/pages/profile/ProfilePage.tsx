import {useState, useEffect} from "react";
import {Link, useNavigate, useSearchParams} from "react-router-dom";
import {ChevronRight, Home, User} from "lucide-react";
import Header from "../../components/layout/Header";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import ProfileSidebar, {ProfileTab} from "./components/ProfileSidebar";
import ProfileInfoTab, {UserProfile} from "./components/ProfileInfoTab";
import AddressBookTab from "./components/AddressBookTab";
import OrdersTab from "./components/OrdersTab";
import ChangePasswordTab from "./components/ChangePasswordTab";
import "./tailwind.css";
import "../../styles/pages/profile/profile-page.css";
import {getUserById, updateUser} from "../../service/userService";

const tabTitle: Record<ProfileTab, string> = {
    info: "Thông tin cá nhân",
    addresses: "Sổ địa chỉ",
    orders: "Đơn hàng của tôi",
    password: "Đổi mật khẩu"
};

export default function ProfilePage() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const tabParam = searchParams.get("tab") as ProfileTab | null;
    const initialTab: ProfileTab =
        tabParam && tabParam in tabTitle ? tabParam : "info";
    const initialOrderCode = searchParams.get("order");

    const [activeTab, setActiveTab] = useState<ProfileTab>(initialTab);

    const handleSelectTab = (tab: ProfileTab) => {
        setActiveTab(tab);
        if (searchParams.toString()) {
            navigate("/profile", {replace: true});
        }
    };
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const id = Number(localStorage.getItem("eversprout-user-id"));
        if (!id || localStorage.getItem("eversprout-logged-in") !== "true") {
            navigate("/login", {replace: true});
            return;
        }

        getUserById(id).then((user) => {
            setProfile({
                memberId: "ES-" + user.id,
                joinedAt: "Chưa ghi nhận",
                fullName: user.fullName,
                phone: user.phone,
                email: user.email,
                birthday: user.birthday || "",
                gender: user.gender || "other"
            });
        }).catch(() => {
            setError("Không thể tải thông tin tài khoản");
        }).finally(() => {
            setLoading(false);
        });
    }, [navigate]);

    async function handleSave(updated: UserProfile) {
        const id = Number(localStorage.getItem("eversprout-user-id"));

        await updateUser(
            id,
            updated.fullName,
            updated.phone,
            updated.birthday,
            updated.gender
        );

        setProfile(updated);
    }

    return (
        <>
            <Header/>
            <Navbar/>

            <div className="w-full bg-[#f8faf9] border-0 border-b border-solid border-[#e5e7eb]">
                <div
                    className="w-full max-w-[1440px] mx-auto px-5 sm:px-8 py-3.5 flex items-center gap-2.5 text-[13px] text-[#6b7280]">
                    <Link to="/" className="inline-flex items-center gap-1.5 text-[#6b7280] hover:text-[#197a35]">
                        <Home size={15}/>
                        <span>Trang chủ</span>
                    </Link>
                    <ChevronRight size={14} className="text-[#9ca3af]"/>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#197a35]">
                        <User size={15}/>
                        <span>Tài khoản</span>
                    </span>
                    <ChevronRight size={14} className="text-[#9ca3af]"/>
                    <span className="text-[#4b5563]">{tabTitle[activeTab]}</span>
                </div>
            </div>

            <main className="profile-page w-full bg-[#f5f8f6] pt-8 pb-20 -mb-[60px]">
                <div className="w-full max-w-[1440px] mx-auto px-5 sm:px-8">
                    {loading ? (
                        <p>Đang tải thông tin tài khoản...</p>
                    ) : error ? (
                        <p>{error}</p>
                    ) : profile && (
                        <div className="grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)] gap-7 xl:gap-8 items-start">
                            <ProfileSidebar
                                fullName={profile.fullName}
                                email={profile.email}
                                activeTab={activeTab}
                                onSelectTab={handleSelectTab}
                                onLogout={() => {
                                    localStorage.removeItem("eversprout-user-id");
                                    localStorage.removeItem("eversprout-logged-in");
                                    navigate("/login");
                                }}
                            />

                            <div className="min-w-0">
                                {activeTab === "info" && (
                                    <ProfileInfoTab profile={profile} onSave={handleSave}/>
                                )}
                                {activeTab === "addresses" && <AddressBookTab/>}
                                {activeTab === "orders" && <OrdersTab initialOrderCode={initialOrderCode}/>}
                                {activeTab === "password" && <ChangePasswordTab/>}
                            </div>
                        </div>
                    )}
                </div>
            </main>

            <Footer/>
        </>
    );
}
