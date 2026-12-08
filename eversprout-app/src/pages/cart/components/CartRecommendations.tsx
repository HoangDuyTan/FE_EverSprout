import type { Product } from "../../../data/products";
import { formatPrice } from "../../../data/cart";
import type { ApiCartItem } from "../../../service/cartService";

interface Props {
    cart: ApiCartItem[];
    products: Product[];
    onAdd: (product: Product) => void;
    disabled: boolean;
}

function CartRecommendations({
     cart,
     products,
     onAdd,
     disabled
 }: Props) {
    const recommendedProducts = products.filter((product) => product.category === "Vật tư trồng cây").slice(0, 3);

    function isUnavailable(product: Product) {
        const quantityInCart = cart.filter((item) => item.productId === product.id)
            .reduce((sum, item) => sum + item.quantity, 0);
        return quantityInCart >= product.stock;
    }

    return (
        <section className="cart-recommendations">
            <p className="recommendations-label">
                CHĂM SÓC TRỌN GÓI
            </p>
            <h2>Vật tư gieo trồng gợi ý đi kèm</h2>
            <div className="recommendations-list">
                {recommendedProducts.map((product) => (
                    <div className="recommendation-card" key={product.id}>
                        <img src={product.image} alt={product.name}/>
                        <h3>{product.name}</h3>
                        <strong>{formatPrice(product.price)}</strong>
                        <button type="button" disabled={disabled || isUnavailable(product)} onClick={() => onAdd(product)}>
                            {isUnavailable(product) ? "Đã hết số lượng" : "Thêm vào đơn"}
                        </button>
                    </div>
                ))}
            </div>
        </section>
    );
}

export default CartRecommendations;
