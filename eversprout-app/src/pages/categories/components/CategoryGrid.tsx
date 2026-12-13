import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { fetchProducts } from "../../../store/productSlice";
import { categoryGroups } from "../../../data/categoryGroups";
import CategoryGroupCard from "./CategoryGroupCard";

export default function CategoryGrid() {
    const dispatch = useAppDispatch();
    const { items: products, loading, error } = useAppSelector((state) => state.products);
    useEffect(() => {
        void dispatch(fetchProducts());
    }, [dispatch]);

    return (
        <section className="category-grid-section">
            <div className="category-grid-heading">
                <span>HỆ DANH MỤC CHUYÊN BIỆT</span>
                <h2>Trọn bộ 6 nhóm sản phẩm cốt lõi</h2>
            </div>
            {loading ? (
                <p>Đang tải danh mục...</p>
            ) : error ? (
                <p role="alert">{error}</p>
            ) : (
                <div className="category-groups-grid">
                    {categoryGroups.map((group) => (
                        <CategoryGroupCard key={group.id} group={group} products={products}/>
                    ))}
                </div>
            )}
        </section>
    );
}
