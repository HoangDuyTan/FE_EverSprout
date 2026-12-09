import { useEffect, useState } from "react";
import type { Product } from "../../../data/products";
import { getProducts } from "../../../service/productService";
import { categoryGroups } from "../../../data/categoryGroups";
import CategoryGroupCard from "./CategoryGroupCard";

export default function CategoryGrid() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;
        getProducts().then((data) => {
                if (active) setProducts(data);
            }).catch(() => {
                if (active) setError("Không thể tải danh mục.");
            }).finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    return (
        <section className="category-grid-section">
            <div className="category-grid-heading">
                <span>HỆ DANH MỤC CHUYÊN BIỆT</span>
                <h2>Trọn bộ 6 nhóm sản phẩm cốt lõi</h2>
            </div>
            {loading ? (
                <p>Đang tải danh mục...</p>
            ): error ? (
                <p role="alert">{error}</p>
            ): (
                <div className="category-groups-grid">
                    {categoryGroups.map((group) => (
                        <CategoryGroupCard key={group.id} group={group} products={products}/>
                    ))}
                </div>
            )}
        </section>
    );
}
