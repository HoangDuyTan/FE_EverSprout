import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, Leaf } from "lucide-react";

const seasonalTips = [
    { name: "Rau dưa họ bầu bí", note: "Chú ý thoát nước" },
    { name: "Cây cóc, ổi, xoài", note: "Kiểm tra bầu rễ" },
    { name: "Đất trồng, giá thể", note: "Tránh úng lâu ngày" }
];

export default function SeasonalBanner() {
    return (
        <section className="category-seasonal">
            <div className="category-seasonal-content">
                <span className="category-seasonal-label">
                    <Leaf size={15} /> Cẩm nang canh tác theo mùa
                </span>
                <h2>Mùa mưa Nam Bộ gieo trồng gì tốt nhất để chống thối rễ?</h2>
                <p>
                    Tham khảo cách chọn cây giống, chuẩn bị đất và chăm sóc bộ rễ
                    khi mưa nhiều để khu vườn phát triển tốt hơn.
                </p>
                <div className="category-seasonal-actions">
                    <Link to="/guides" className="category-seasonal-button">
                        Xem cẩm nang trồng trọt <ArrowRight size={16} />
                    </Link>
                    <Link to="/products?group=fruit" className="category-seasonal-secondary">
                        Khám phá cây giống
                    </Link>
                </div>
            </div>
            <div className="category-seasonal-calendar">
                <div className="category-seasonal-calendar-title">
                    <strong>GỢI Ý CHĂM CÂY MÙA MƯA</strong>
                    <CalendarDays size={18} />
                </div>
                {seasonalTips.map((item) => (
                    <div className="category-seasonal-item" key={item.name}>
                        <span>{item.name}</span>
                        <strong>{item.note}</strong>
                    </div>
                ))}
            </div>
        </section>
    );
}
