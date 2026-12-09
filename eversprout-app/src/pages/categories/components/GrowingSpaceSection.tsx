import { useEffect, useState } from "react";
import { Building2, Sun, House, Tractor } from "lucide-react";
import GrowingSpaceCard from "./GrowingSpaceCard";
import { getProducts } from "../../../service/productService";
import type { Product } from "../../../data/products";

const growingSpaces = [
    {
        id: 1,
        icon: Building2,
        title: "Vườn ban công chung cư",
        description: "Khám phá các loại cây cảnh phù hợp với không gian xanh tại nhà.",
        category: "Cây hoa kiểng & Leo giàn"
    },
    {
        id: 2,
        icon: Sun,
        title: "Sân thượng nhiệt đới",
        description: "Tham khảo các giống cây ăn trái cho khu vực có nhiều ánh nắng.",
        category: "Cây ăn trái"
    },
    {
        id: 3,
        icon: House,
        title: "Nhà phố & Sân vườn",
        description: "Khám phá các loại rau giống và cây trồng phục vụ gia đình.",
        category: "Cây rau hữu cơ mầm"
    },
    {
        id: 4,
        icon: Tractor,
        title: "Nông trại quy mô nhỏ",
        description: "Tham khảo vật tư và dụng cụ hỗ trợ chăm sóc cây trồng.",
        category: "Vật tư trồng cây"
    }
];

export default function GrowingSpaceSection() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        getProducts().then((data) => setProducts(data)).catch(() => setError(true)).finally(() => setLoading(false));
    }, []);

    return (
        <section className="growing-space-section">
            <div className="growing-space-heading">
                <div>
                    <span>ĐỊNH HƯỚNG CANH TÁC</span>
                    <h2>Chọn theo vị trí trồng trọt & không gian sống</h2>
                </div>
                <p>4 gợi ý khám phá sản phẩm</p>
            </div>
            <div className="growing-space-grid">
                {growingSpaces.map((space) => {
                    const count = products.filter((product) => product.category === space.category).length;
                    const countText = loading ? "Đang tải...": error ? "Chưa tải được": `${count} sản phẩm`;
                    return (
                        <GrowingSpaceCard key={space.id} icon={space.icon} title={space.title} description={space.description} category={space.category} countText={countText}/>
                    );
                })}
            </div>
        </section>
    );
}
