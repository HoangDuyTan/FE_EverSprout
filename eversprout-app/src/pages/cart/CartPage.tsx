import {useEffect, useRef, useState} from "react";
import {useNavigate} from "react-router-dom";
import Header from "../../components/layout/Header";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import {getProducts} from "../../service/productService";
import type {Product} from "../../data/products";
import {formatPrice} from "../../data/cart";
import {getCartUserId, getCartItems, addCartItem, updateCartQuantity, deleteCartItem} from "../../service/cartService";
import type {ApiCartItem} from "../../service/cartService";
import {COUPON_CODE, getQuantityInCart, validateCart, calculateCart} from "../../utils/cartCalculations";
import CartItem from "./components/CartItem";
import CartSummary from "./components/CartSummary";
import CartRecommendations from "./components/CartRecommendations";
import CartToast from "../../components/common/CartToast";
import { useCartToast } from "../../hooks/useCartToast";
import "../../styles/pages/cart/cart.css";

function CartPage() {
    // state qlý Cart
    const navigate = useNavigate();
    const [cart, setCart] = useState<ApiCartItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const busyRef = useRef(false);
    const { toast, showToast } = useCartToast();

    // state qlý voucher
    const [coupon, setCoupon] = useState("");
    const [couponApplied, setCouponApplied] = useState(false);
    const [message, setMessage] = useState("");

    const [products, setProducts] = useState<Product[]>([]);

    // update Cart khi dlieu thay đổi
    useEffect(() => {
        let active = true;
        try {
            getCartUserId();
        } catch {
            navigate("/login");
            return;
        }
        getCartItems().then((items) => {
            if (active) setCart(items);
        }).catch((err) => {
            if (active) {
                setError(err instanceof Error ? err.message : "Không thể tải giỏ hàng.");
            }
        }).finally(() => {
            if (active) setLoading(false);
        });
        return () => {
            active = false;
        };
    }, [navigate]);

    useEffect(() => {
        getProducts().then((data) => {
            setProducts(data);
        }).catch(() => {
            setMessage("Không thể tải sản phẩm.");
        });
    }, []);

    //tăng sluongF
    async function runCartAction(action: () => Promise<unknown>, successMessage: string) {
        if (busyRef.current) return;

        busyRef.current = true;
        setBusy(true);
        setError("");
        try {
            await action();
            setCart(await getCartItems());
            showToast(successMessage, "success");
        } catch (err) {
            showToast(
                err instanceof Error ? err.message : "Thao tác giỏ hàng thất bại.", "error");
            try {
                setCart(await getCartItems());
            } catch {
                setError("Không thể kết nối API giỏ hàng.");
            }
        } finally {
            busyRef.current = false;
            setBusy(false);
        }
    }

    function increaseQuantity(cartId: number) {
        const item = cart.find((i) => i.id === cartId);
        if (!item) return;
        void runCartAction(() => updateCartQuantity(cartId, item.quantity + 1), "Đã tăng số lượng " + item.product.name);
    }

    function decreaseQuantity(cartId: number) {
        const item = cart.find((i) => i.id === cartId);
        if (!item || item.quantity <= 1) return;
        void runCartAction(() => updateCartQuantity(cartId, item.quantity - 1), "Đã giảm số lượng " + item.product.name);
    }

    function removeItem(cartId: number) {
        void runCartAction(() => deleteCartItem(cartId), "Đã xóa sản phẩm khỏi giỏ hàng.");
    }

    // them sp mua kèm
    function addItem(product: Product) {
        void runCartAction(() => addCartItem(product, 1), "Đã thêm " + product.name + " vào giỏ hàng.");
    }

    // áp dụng mã giảm giá
    function applyCoupon() {
        if (cart.length === 0) {
            setCouponApplied(false);
            showToast("Giỏ hàng đang trống.", "warning");
            return;
        }
        const code = coupon.trim().toUpperCase();
        if (code !== COUPON_CODE) {
            setCouponApplied(false);
            showToast("Mã giảm giá không hợp lệ.", "error");
            return;
        }
        setCouponApplied(true);
        showToast("Áp dụng mã giảm giá thành công!", "success");
    }


    //tạm tính
    const {subtotal, shipping, discount, total, remaining} = calculateCart(cart, couponApplied);
    const cartIssue = validateCart(cart);



    function checkout() {
        if (loading || busy) return;
        if (error) {
            setMessage("Không thể xác nhận dữ liệu giỏ hàng.");
            return;
        }
        if (cart.length === 0) {
            setMessage("Giỏ hàng đang trống.");
            return;
        }
        if (cartIssue) {
            setMessage(cartIssue);
            return;
        }
        navigate("/payment");
    }


    return (
        <>
            <CartToast toast={toast} />
            <Header/>
            <Navbar/>
            <main className="cart-page">
                <div className="container">
                    {/*title */}
                    <div className="cart-top">
                        <div>
                            <p className="cart-breadcrumb">
                                <a href="/">Trang chủ</a> / Giỏ hàng của bạn
                            </p>
                            <div className="cart-title">
                                <h1>Giỏ hàng của bạn</h1>
                                <span>{cart.length} sản phẩm</span>
                            </div>
                        </div>
                        <div className="cart-steps">
                            <strong>1. Giỏ hàng</strong>
                            <span>→ 2. Thanh toán</span>
                            <span>→ 3. Hoàn tất</span>
                        </div>
                    </div>
                    {/*Tbao free vận chuyển */}
                    <div className="cart-shipping-banner">
                        <h3> {remaining === 0 ? "Bạn đã đủ điều kiện miễn phí giao hàng!" : "Mua thêm " + formatPrice(remaining) + " để được miễn phí giao hàng"} </h3>
                        <p>Miễn phí vận chuyển cho đơn từ 300.000đ.</p>
                        <div className="cart-progress">
                            <div style={{width: Math.min((subtotal / 300000) * 100, 100) + "%",}}/>
                        </div>
                    </div>
                    {/* Tbao hành động */}
                    {message && (
                        <div className="cart-message" role="status">
                            <span>{message}</span>
                            <button type="button" onClick={() => setMessage("")} aria-label="Đóng thông báo"> ×</button>
                        </div>
                    )}
                    {loading && (
                        <p role="status">
                            Đang tải giỏ hàng...
                        </p>
                    )}
                    {error && (
                        <p className="cart-message" role="alert">
                            {error}
                        </p>
                    )}
                    {!loading && cartIssue && (
                        <div className="cart-message" role="alert">
                            {cartIssue}
                        </div>
                    )}
                    <div className="cart-layout">
                        {/* Column left */}
                        <div className="cart-left">
                            <div className="cart-table">
                                <div className="cart-table-header">
                                    <span>SẢN PHẨM CÂY GIỐNG</span>
                                    <span>ĐƠN GIÁ</span>
                                    <span>SỐ LƯỢNG</span>
                                    <span>THÀNH TIỀN</span>
                                    <span></span>
                                </div>
                                {!loading && !error && cart.map((item) => {
                                    const totalInCart = getQuantityInCart(cart, item.productId);
                                    return (
                                        <CartItem
                                            key={item.id}
                                            item={item}
                                            onIncrease={increaseQuantity}
                                            onDecrease={decreaseQuantity}
                                            onRemove={removeItem}
                                            canIncrease={totalInCart < item.product.stock}
                                            disabled={busy}
                                        />
                                    );
                                })}
                                {!loading && cart.length === 0 && (
                                    <div className="cart-empty">
                                        <h3>Giỏ hàng đang trống</h3>
                                        <p>Hãy chọn một vài cây giống nhé!</p>
                                        <a href="/products">Khám phá sản phẩm</a>
                                    </div>
                                )}
                            </div>
                            {/*Tiếp tục mua && nhập mã */}
                            <div className="cart-actions">
                                <a href="/products"> ← Tiếp tục chọn cây giống </a>
                                <form className="cart-coupon"
                                      onSubmit={(e) => {
                                          e.preventDefault();
                                          applyCoupon();
                                      }}
                                >
                                    <input type="text" placeholder="Nhập mã giảm giá" value={coupon}
                                           onChange={(e) => {
                                               setCoupon(e.target.value);
                                               setCouponApplied(false);
                                           }}
                                    />
                                    <button type="submit"> Áp dụng</button>
                                </form>
                            </div>

                            {/*Gợi ý sp */}
                            <CartRecommendations cart={cart} products={products} onAdd={addItem} disabled={busy}/>
                        </div>
                        {/* Column right */}
                        <div className="cart-right">
                            <CartSummary subtotal={subtotal}
                                         shipping={shipping}
                                         discount={discount}
                                         total={total}
                                         onCheckout={checkout}/>

                            <div className="cart-help">
                                <h3>Cần hướng dẫn trồng cây?</h3>
                                <p>
                                    Đội ngũ EverSprout sẵn sàng hỗ trợ
                                    bạn lựa chọn và chăm sóc cây giống.
                                </p>
                            </div>
                        </div>

                    </div>
                </div>
            </main>

            <Footer/>
        </>
    );
}

export default CartPage;
