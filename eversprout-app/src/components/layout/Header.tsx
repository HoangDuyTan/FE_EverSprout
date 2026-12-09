import "../../styles/layout/header.css";
import {Heart, Bell, ShoppingCart, User} from "lucide-react";
import {Link, useNavigate,useLocation } from "react-router-dom";
import {FormEvent, useEffect, useState} from "react";
import { getCartRecords } from "../../service/cartService";

export default function Header() {
    const location = useLocation();
    const [cartCount, setCartCount] = useState(0);
    const [cartReady, setCartReady] = useState(false);
    const [favoriteCount, setFavoriteCount] = useState(0);
    const [search, setSearch] = useState("");
    const navigate = useNavigate();
    const isLoggedIn = localStorage.getItem("eversprout-logged-in") === "true";


    useEffect(() => {
        let active = true;
        let requestId = 0;
        async function updateCartCount() {
            const currentRequest = ++requestId;
            const loggedIn = localStorage.getItem("eversprout-logged-in") === "true";
            const userId = Number(localStorage.getItem("eversprout-user-id"));

            if (!loggedIn || !Number.isSafeInteger(userId) || userId <= 0) {
                setCartCount(0);
                setCartReady(true);
                return;
            }

            setCartReady(false);
            try {
                const records = await getCartRecords();
                if (!active || currentRequest !== requestId) return;
                const total = records.reduce((sum, item) => sum + item.quantity, 0);

                setCartCount(total);
                setCartReady(true);
            } catch {
                if (!active || currentRequest !== requestId) return;
                setCartCount(0);
                setCartReady(false);
            }
        }

        function refreshCart() {
            void updateCartCount();
        }
        refreshCart();
        window.addEventListener("cart-updated", refreshCart);
        window.addEventListener("auth-updated", refreshCart);
        window.addEventListener("storage", refreshCart);

        return () => {
            active = false;
            requestId++;
            window.removeEventListener("cart-updated", refreshCart);
            window.removeEventListener("auth-updated", refreshCart);
            window.removeEventListener("storage", refreshCart);
        };
    }, [location.key]);

    function handleSearch(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const keyword = search.trim();
        if (!keyword) {
            navigate(`/products`);
            return;
        }

        navigate(`/products?search=${encodeURIComponent(keyword)}`)
    }

    return (
        <header className="header">
            <div className="header-main container">
                <Link to="/" className="logo">
                    <strong>EverSprout</strong>
                    <span>Cội nguồn cây giống</span>
                </Link>

                <form className="search-box" onSubmit={handleSearch}>
                    <input type="text" value={search} placeholder="Tìm kiếm cây giống bưởi, ổi, bầu, rau sạch..."
                           onChange={(e) => setSearch(e.target.value)}/>
                    <button type="submit">Tìm</button>
                </form>

                <div className="header-actions">
                    <div className="hotline">
                        <span>Hotline tư vấn</span>
                        <strong>1900 6868</strong>
                    </div>

                    <Link to="/favorites" className="icon-btn favorite-link" title="Danh sách yêu thích"><Heart size={20}/></Link>
                    <button type="button" className="icon-btn" title="Thông báo"><Bell size={20}/></button>
                    <Link to="/cart" className="icon-btn cart-link" title="Giỏ hàng">
                        <ShoppingCart size={20}/>
                        {cartReady && cartCount > 0 && (
                            <span className="cart-badge">
                                {cartCount > 99 ? "99+" : cartCount}
                            </span>
                        )}
                    </Link>

                    <Link
                        to={isLoggedIn ? "/profile" : "/login"}
                        className={isLoggedIn ? "icon-btn prof" : "account"}
                        title={isLoggedIn ? "Tài khoản" : "Đăng nhập"}
                    >
                        {isLoggedIn ? <User size={20}/> : "Đăng nhập"}
                    </Link>
                </div>
            </div>
        </header>
    );
}