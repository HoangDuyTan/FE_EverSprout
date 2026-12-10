import {Heart, ShoppingCart, Star} from "lucide-react";
import {useRef, useState} from "react";
import "../../styles/common/product-card.css"
import {Link, useNavigate} from "react-router-dom";
import { formatPrice} from "../../data/cart";
import type {Product} from "../../data/products";
import {isFavorite, toggleFavorite} from "../../data/favorites";
import { getProductById } from "../../service/productService";
import { addCartItem, getCartUserId } from "../../service/cartService";
import CartToast from "./CartToast";
import { useCartToast } from "../../hooks/useCartToast";

export default function ProductCard(product: Product) {
    const {id, image, name, scientificName, price, rating, sold, tag, stock} = product;
    const navigate = useNavigate();
    const [favorite, setFavorite] = useState(() => isFavorite(id));
    const [adding, setAdding] = useState(false);
    const addingRef = useRef(false);
    const { toast, showToast } = useCartToast();

    async function handleAddToCart(buyNow = false) {
        if (addingRef.current) return;
        try {
            getCartUserId();
        } catch {
            showToast("Vui lòng đăng nhập trước khi thêm vào giỏ hàng.", "warning");
            return;
        }
        addingRef.current = true;
        setAdding(true);
        try {
            const product = await getProductById(id);
            await addCartItem(product, 1);
            if (buyNow) {
                navigate("/cart");
            } else {
                showToast("Đã thêm sản phẩm vào giỏ hàng!", "success");
            }
        } catch (error) {
            showToast(error instanceof Error ? error.message : "Không thể thêm sản phẩm.", "error");
        } finally {
            addingRef.current = false;
            setAdding(false);
        }
    }

    // button adtocart k reload
    function handleAdd() {
        void handleAddToCart(false);
    }

    function handleFavorite() {
        const value = toggleFavorite(id);
        setFavorite(value);
    }

    // button mua ngay -> chuyển đến cart
    function handleBuy() {
        void handleAddToCart(true);
    }

    return (
        <article className="product-card">
            <CartToast toast={toast} />
            <div className="product-card-image-wrapper">
                <img src={image} alt={name} className="product-card-image" loading="lazy"/>
                {tag && (<span className="product-card-tag">{tag}</span>)}
                <button type="button" className={`product-card-favorite ${favorite ? "active" : ""}`}
                        aria-label={favorite ? "Xóa khỏi yêu thích" : "Thêm vào yêu thích"} onClick={handleFavorite}>
                    <Heart size={17} fill={favorite ? "currentColor" : "none"}/>
                </button>
            </div>
            <div className="product-card-content">
                <div className="product-card-rating">
                    <Star size={13} fill="currentColor"/>
                    <strong>{rating}</strong>
                    <span>({sold})</span>
                </div>
                <h3><Link to={`/products/${id}`}>{name}</Link></h3>
                {scientificName && <p>{scientificName}</p>}
                <div className="product-card-bottom">
                    <strong>{formatPrice(price)}</strong>
                    <div className="product-card-actions">
                        <button type="button" onClick={handleAdd} disabled={stock === 0}>
                            <ShoppingCart size={14}/> Thêm giỏ
                        </button>
                        <button type="button" onClick={handleBuy} disabled={stock === 0}> Mua ngay</button>
                    </div>
                </div>
            </div>
        </article>
    );
}
