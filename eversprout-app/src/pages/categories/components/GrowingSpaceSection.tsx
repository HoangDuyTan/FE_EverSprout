import { useEffect } from "react";
import { Building2, Sun, House, Tractor } from "lucide-react";
import GrowingSpaceCard from "./GrowingSpaceCard";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { fetchProducts } from "../../../store/productSlice";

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
    const dispatch = useAppDispatch();
    const { items: products, loading, error } = useAppSelector((state) => state.products);
    useEffect(() => {
        void dispatch(fetchProducts());
    }, [dispatch]);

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
                    const countText = loading ? "Đang tải..." : error ? "Chưa tải được" : `${count} sản phẩm`;
                    return (
                        <GrowingSpaceCard
                            key={space.id}
                            icon={space.icon}
                            title={space.title}
                            description={space.description}
                            category={space.category}
                            countText={countText}
                        />
                    );
                })}
            </div>
        </section>
    );
}
