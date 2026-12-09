import {BadgeCheck,PackageCheck, Headset, RefreshCw} from "lucide-react";

const commitments = [
    {
        icon: BadgeCheck,
        title: "Giống cây F1 tuyển chọn",
        description: "Các giống cây được chọn lọc và chăm sóc trước khi cung cấp đến khách hàng."
    },
    {
        icon: PackageCheck,
        title: "Đóng gói bảo vệ bộ rễ",
        description: "Cây giống được đóng gói cẩn thận nhằm hạn chế hư hại trong quá trình vận chuyển."
    },
    {
        icon: Headset,
        title: "Đồng hành kỹ thuật",
        description: "Hỗ trợ tư vấn kỹ thuật trồng và chăm sóc cây trong từng giai đoạn phát triển."
    },
    {
        icon: RefreshCw,
        title: "Hỗ trợ đổi trả trong 7 ngày",
        description: "Tiếp nhận yêu cầu đổi trả theo điều kiện và chính sách của cửa hàng."
    }
];

export default function QualityCommitments() {
    return (
        <section className="category-quality">
            <div className="category-quality-heading">
                <span>AN TÂM GIEO TRỒNG</span>
                <h2>Cam kết quy chuẩn cây giống EverSprout</h2>
                <p>
                    Đồng hành cùng bạn trong hành trình
                    xây dựng khu vườn xanh.
                </p>
            </div>
            <div className="category-quality-grid">
                {commitments.map((item) => {
                    const Icon = item.icon;
                    return (
                        <div className="category-quality-card" key={item.title}>
                            <div className="category-quality-icon">
                                <Icon size={26} />
                            </div>
                            <h3>{item.title}</h3>
                            <p>{item.description}</p>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
