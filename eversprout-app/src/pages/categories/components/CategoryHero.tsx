import { Link } from "react-router-dom";
import { House, Leaf } from "lucide-react";
import { useEffect, useState } from "react";
import { getProducts } from "../../../service/productService";

export default function CategoryHero() {

    const [stats, setStats] = useState<{
        products: number;
        groups: number;
    } | null>(null);

    useEffect(() => {
        getProducts()
            .then((data) => {
                setStats({
                    products: data.length,
                    groups: new Set(
                        data.map((item) => item.category)
                    ).size
                });
            })
            .catch(() => {
                setStats(null);
            });
    }, []);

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
                        <strong>{stats ? stats.products : "--"} Mẫu</strong> {/* gọi getProducts() để lấy data từ Json Server*/}
                    </div>
                    <div>
                        <span>NHÓM ĐANG BÁN</span>
                        <strong>{stats ? stats.groups : "--"} Nhóm</strong>
                    </div>
                </div>
            </div>
        </section>
    );
}
