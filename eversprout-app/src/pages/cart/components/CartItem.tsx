import { Trash2 } from "lucide-react";
import { formatPrice } from "../../../data/cart";
import type { ApiCartItem } from "../../../service/cartService";

interface Props {
    item: ApiCartItem;
    onIncrease: (cartId: number) => void;
    onDecrease: (cartId: number) => void;
    onRemove: (cartId: number) => void;
    canIncrease: boolean;
    disabled: boolean;
}

function CartItem({
      item,
      onIncrease,
      onDecrease,
      onRemove,
      canIncrease,
      disabled
    }: Props) {
    const product = item.product;
    const unitPrice = item.unitPrice;
    const total = unitPrice * item.quantity;

    return (
        <div className="cart-item">
            <div className="cart-item-product">
                <img src={product.image} alt={product.name}/>
                <div>
                    <h3>{product.name}</h3>
                    <p>{product.category}</p>
                    {item.variantName && (
                        <p>Kích thước: {item.variantName}</p>
                    )}
                    <span>{product.location}</span>
                </div>
            </div>
            <div className="cart-item-price">
                {formatPrice(unitPrice)}
            </div>
            <div className="cart-quantity">
                <button type="button" onClick={() => onDecrease(item.id)} disabled={disabled || item.quantity <= 1}>-</button>
                <span>{item.quantity}</span>
                <button type="button" onClick={() => onIncrease(item.id)} disabled={disabled || !canIncrease}>+</button>
            </div>
            <div className="cart-item-total">
                {formatPrice(total)}
            </div>
            <button type="button" className="cart-remove" onClick={() => onRemove(item.id)} disabled={disabled} aria-label={`Xóa ${product.name}`}>
                <Trash2 size={17}/>
            </button>
        </div>
    );
}

export default CartItem;
