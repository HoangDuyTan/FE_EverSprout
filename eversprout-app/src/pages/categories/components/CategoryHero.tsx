import { Link } from "react-router-dom";
import { House, Leaf } from "lucide-react";
import { categories, products } from "../../../data/products";

export default function CategoryHero() {
    return (
        <section className="category-hero">
            <div className="category-breadcrumb">
                <Link to="/"> <House size={13} /> Trang chủ</Link>
                <span>/</span>
                <span> Danh mục sản phẩm & Hệ sinh thái gieo trồng </span>
            </div>
            <div className="category-hero-content">
                <div className="category-hero-left">
                    <div className="category-hero-label">
                        <Leaf size={14} /> Hệ sinh thái vườn ươm Củ Chi
                    </div>
                    <h1> Tất cả Danh mục Cây giống & Vật tư Nông nghiệp Xanh </h1>
                    <p> Khám phá các giống cây ăn trái,rau hữu cơ, hoa kiểng và vật tư chăm sóc cây trồng phù hợp với khu vườn của bạn. </p>
                </div>
                <div className="category-hero-stats">
                    <div>
                        <span>TỔNG SẢN PHẨM</span>
                        <strong>{products.length} Mẫu</strong>
                    </div>
                    <div>
                        <span>NHÓM ĐANG BÁN</span>
                        <strong>{categories.length} Nhóm</strong>
                    </div>
                </div>
            </div>
        </section>
    );
}
