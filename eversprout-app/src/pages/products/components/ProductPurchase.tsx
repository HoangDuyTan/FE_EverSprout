import type { Product } from "../../../data/products";
import { formatPrice } from "../../../data/cart";
import { getCartUserId } from "../../../service/cartService";
import { useAppDispatch } from "../../../store/hooks";
import { addItemToCart } from "../../../store/cartSlice";
import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useCartToast } from "../../../hooks/useCartToast";

interface ProductPurchaseProps {
    product: Product;
}

export default function ProductPurchase({
    product
}: ProductPurchaseProps) {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const [selectedVariantId, setSelectedVariantId] = useState(product.variants?.[0]?.id ?? "standard");
    const [quantity, setQuantity] = useState(1);
    const [adding, setAdding] = useState(false);
    const addingRef = useRef(false);
    const selectedVariant = product.variants?.find((variant) => variant.id === selectedVariantId);
    const price = selectedVariant?.price ?? product.price;
    const totalPrice = price * quantity;
    const showDiscount = selectedVariantId === "standard" && product.oldPrice > price;
    const discountPercent = showDiscount ? Math.round(((product.oldPrice - price) / product.oldPrice) * 100) : 0;
    const { showToast } = useCartToast();

    function increaseQuantity() {
        if (quantity < product.stock) {
            setQuantity(quantity + 1);
        }
    }

    function decreaseQuantity() {
        if (quantity > 1) {
            setQuantity(quantity - 1);
        }
    }

    async function handleCartAction(buyNow: boolean) {
        if (addingRef.current) return;

        if (!Number.isInteger(quantity) || quantity < 1 || quantity > product.stock) {
            showToast("Số lượng sản phẩm không hợp lệ.", "error");
            return;
        }

        try {
            getCartUserId();
        } catch {
            showToast("Vui lòng đăng nhập trước khi thêm vào giỏ hàng.", "warning");
            return;
        }
        addingRef.current = true;
        setAdding(true);

        try {
            await dispatch(addItemToCart({ product, quantity, variant: selectedVariant })).unwrap();

            if (buyNow) {
                navigate("/cart");
            } else {
                showToast("Đã thêm sản phẩm vào giỏ hàng!", "success");
            }
        } catch (error) {
            const message =
                typeof error === "object" && error !== null && "message" in error && typeof error.message === "string" && error.message
                    ? error.message
                    : "Không thể thêm sản phẩm vào giỏ hàng.";
            showToast(message, "error");
        } finally {
            addingRef.current = false;
            setAdding(false);
        }
    }

    function handleAddToCart() {
        void handleCartAction(false);
    }

    function handleBuyNow() {
        void handleCartAction(true);
    }

    return (
        <div className="product-detail-info">
            <div className="purchase-category">
                <span>{product.category}</span>
                <span> Mã: GS-{String(product.id).padStart(3, "0")}</span>
            </div>
            <h1 className="purchase-title">{product.name} </h1>
            <p className="purchase-scientific">{product.scientificName} - {product.tag} </p>
            <div className="purchase-rating">
                <span className="purchase-stars">★★★★★</span>
                <strong>{product.rating}</strong>
                <span>({product.reviews} đánh giá)</span>
                <span>· {product.sold} đã bán</span>
                <span className="purchase-stock">
                    · {product.stock > 0 ? `Còn ${product.stock} sản phẩm` : "Hết hàng"}
                </span>
            </div>
            <div className="purchase-price-box">
                <div className="purchase-price-row">
                    <strong className="purchase-price">{formatPrice(price)}</strong>
                    {showDiscount && (
                        <>
                            <del>{formatPrice(product.oldPrice)}</del>
                            <span className="purchase-discount">Giảm {discountPercent}%</span>
                        </>
                    )}
                </div>
                <p>Giá bán sản phẩm tại EverSprout.</p>
            </div>

            {product.variants && product.variants.length > 0 && (
                <div className="purchase-variants">
                    <h3>Kích thước chiều cao cây:</h3>
                    <div className="purchase-variant-list">
                        {product.variants.map((variant) => (
                            <button
                                key={variant.id}
                                type="button"
                                className={`purchase-variant ${selectedVariantId === variant.id ? "active" : ""}`}
                                onClick={() => setSelectedVariantId(variant.id)}
                            >
                                <strong>{variant.name}</strong>
                                <small>{variant.description}</small>
                                <span>{formatPrice(variant.price)}</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <div className="purchase-quantity-section">
                <h3>Số lượng đặt mua:</h3>
                <div className="purchase-quantity-row">
                    <div className="purchase-quantity">
                        <button type="button" onClick={decreaseQuantity} disabled={quantity <= 1}> -</button>
                        <span>{quantity}</span>
                        <button type="button" onClick={increaseQuantity} disabled={quantity >= product.stock}> +</button>
                    </div>
                    <p> Tổng tạm tính: <strong> {formatPrice(totalPrice)}</strong></p>
                </div>
            </div>

            <div className="purchase-actions">
                <button
                    type="button"
                    className="purchase-add-btn"
                    onClick={handleAddToCart}
                    disabled={adding || product.stock <= 0}
                >
                    {adding ? "Đang xử lý..." : "Thêm vào giỏ hàng"}
                </button>

                <button
                    type="button"
                    className="purchase-buy-btn"
                    onClick={handleBuyNow}
                    disabled={adding || product.stock <= 0}
                >
                    Mua ngay
                </button>
            </div>
            <div className="purchase-support">
                <div>
                    <strong>Đóng gói cẩn thận</strong>
                    <p>Hạn chế hư hại trong quá trình vận chuyển.</p>
                </div>
                <div>
                    <strong>Hỗ trợ chăm sóc cây</strong>
                    <p>Tư vấn kỹ thuật và cách trồng cây giống.</p>
                </div>
            </div>
        </div>
    );
}
