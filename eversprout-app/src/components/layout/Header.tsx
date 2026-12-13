import "../../styles/layout/header.css";
import { Heart, Bell, ShoppingCart, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { FormEvent, useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchCart } from "../../store/cartSlice";

export default function Header() {
    const dispatch = useAppDispatch();
    const auth = useAppSelector((state) => state.auth);
    const { items: cart, loading: cartLoading, error: cartError } = useAppSelector((state) => state.cart);
    const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartReady = auth.loggedIn && !cartLoading && !cartError;
    const [search, setSearch] = useState("");
    const navigate = useNavigate();
    const isLoggedIn = auth.loggedIn;

    useEffect(() => {
        if (auth.loggedIn && auth.userId) {
            void dispatch(fetchCart());
        }
    }, [dispatch, auth.loggedIn, auth.userId]);

    function handleSearch(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const keyword = search.trim();
        if (!keyword) {
            navigate("/products");
            return;
        }

        navigate(`/products?search=${encodeURIComponent(keyword)}`);
    }

    return (
        <header className="header">
            <div className="header-main container">
                <Link to="/" className="logo">
                    <strong>EverSprout</strong>
                    <span>Cội nguồn cây giống</span>
                </Link>

                <form className="search-box" onSubmit={handleSearch}>
                    <input
                        type="text"
                        value={search}
                        placeholder="Tìm kiếm cây giống bưởi, ổi, bầu, rau sạch..."
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <button type="submit">Tìm</button>
                </form>

                <div className="header-actions">
                    <div className="hotline">
                        <span>Hotline tư vấn</span>
                        <strong>1900 6868</strong>
                    </div>

                    <Link to="/favorites" className="icon-btn favorite-link" title="Danh sách yêu thích">
                        <Heart size={20}/>
                    </Link>
                    <button type="button" className="icon-btn" title="Thông báo">
                        <Bell size={20}/>
                    </button>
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
