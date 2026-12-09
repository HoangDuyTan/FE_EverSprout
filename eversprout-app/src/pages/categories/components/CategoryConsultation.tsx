import { Link } from "react-router-dom";
import { Sprout, Phone, MessageCircle, ArrowRight } from "lucide-react";

export default function CategoryConsultation() {
    return (
        <section className="category-consultation">
            <div className="category-consultation-info">
                <div className="category-consultation-icon">
                    <Sprout size={26} />
                </div>
                <div className="category-consultation-text">
                    <h3> Chưa chọn được giống cây phù hợp với ban công của bạn? </h3>
                    <p> EverSprout hỗ trợ tư vấn cây giống và kỹ thuật chăm sóc phù hợp với không gian trồng của bạn.</p>
                </div>
            </div>
            <div className="category-consultation-actions">
                <a href="tel:19006868" className="category-consultation-hotline" >
                    <Phone size={16} />
                    Hotline 1900 6868
                </a>
                <Link to="/contact" className="category-consultation-contact">
                    <MessageCircle size={16} />
                    Gửi yêu cầu tư vấn
                    <ArrowRight size={15} />
                </Link>
            </div>
        </section>
    );
}
