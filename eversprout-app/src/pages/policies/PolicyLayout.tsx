import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import Header from "../../components/layout/Header";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import "../../styles/pages/policies/policyLayout.css";

interface Props {
    title: string;
    description: string;
    children: ReactNode;
    pageClass?: string;
}

function PolicyLayout({ title, description, children, pageClass = ""}: Props) {
    return (
        <>
            <Header />
            <Navbar />
            <main className={`es-policy-page ${pageClass}`}>
                <div className="es-policy-container">
                    <p className="es-policy-breadcrumb">
                        <Link to="/">Trang chủ</Link> / {title}
                    </p>
                    <div className="es-policy-heading">
                        <span>EVERSPROUT - CAM KẾT CHẤT LƯỢNG</span>
                        <h1>{title}</h1>
                        <p>{description}</p>
                    </div>
                    <div className="es-policy-content">
                        {children}
                        <div className="es-policy-support">
                            <h3>Bạn cần hỗ trợ thêm?</h3>
                            <p>
                                EverSprout luôn sẵn sàng tiếp nhận
                                và giải đáp thắc mắc của khách hàng.
                            </p>
                            <Link to="/contact">Liên hệ EverSprout</Link>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </>
    );
}

export default PolicyLayout;
