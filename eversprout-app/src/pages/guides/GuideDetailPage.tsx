import {ArrowLeft, Clock, Eye, Lightbulb} from "lucide-react";
import {Link, useParams} from "react-router-dom";

import Header from "../../components/layout/Header";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";

import {useEffect, useState} from "react";
import {getGuideById} from "../../service/guideService";
import type {Guide} from "../../data/guides";

import "../../styles/pages/guides/guide-detail-page.css";

export default function GuideDetailPage() {
    const {id} = useParams();
    const guideId = Number(id);
    const [guide, setGuide] = useState<Guide | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!Number.isSafeInteger(guideId) || guideId <= 0) {
            setError("Mã bài viết không hợp lệ.");
            setLoading(false);
            return;
        }

        let active = true;
        setLoading(true);
        setError("");
        setGuide(null);

        getGuideById(guideId)
            .then((data) => {
                if (active) setGuide(data);
            })
            .catch(() => {
                if (active) setError("Không tìm thấy bài viết.");
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [guideId]);

    const detail = guide?.intro && guide.sections
        ? {
            intro: guide.intro,
            sections: guide.sections,
            tips: guide.tips ?? []
        } : null;

    return (
        <>
            <Header/>
            <Navbar/>

            <main className="guide-detail-page">
                <div className="container">
                    <Link to="/guides" className="guide-back"><ArrowLeft size={16}/>Quay lại cẩm nang</Link>

                    {loading ? (
                        <div className="guide-detail-empty">Đang tải bài viết...</div>
                    ) : error || !guide ? (
                        <div className="guide-detail-empty">
                            {error || "Không tìm thấy bài viết."}
                        </div>
                    ) : (
                        <article className="guide-detail">
                            <header className="guide-detail-header">
                                <span className="guide-detail-category">{guide.category}</span>
                                <h1>{guide.title}</h1>
                                <p>{guide.desc}</p>
                                <div className="guide-detail-meta">
                                    <span><Clock size={15}/>{guide.readTime} phút đọc</span>
                                    <span><Eye size={15}/>{guide.views} lượt xem</span>
                                    <span>{new Date(guide.date).toLocaleDateString("vi-VN")}</span>
                                </div>
                            </header>

                            <div className="guide-detail-img">
                                <img src={guide.image} alt={guide.title}/>
                            </div>

                            <div className="guide-detail-content">
                                {detail ? (
                                    <>
                                        <p className="guide-intro">{detail.intro}</p>

                                        {detail.sections.map((section) => (
                                            <section key={section.title} className="guide-detail-section">
                                                <h2>{section.title}</h2>

                                                {section.content.map((text, index) => (
                                                    <p key={index}>{text}</p>
                                                ))}
                                            </section>
                                        ))}

                                        <div className="guide-tips">
                                            <div className="guide-tips-title">
                                                <Lightbulb size={20}/>
                                                <h3>Một số lưu ý</h3>
                                            </div>

                                            <ul>
                                                {detail.tips.map((tip) => (
                                                    <li key={tip}>{tip}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    </>
                                ) : (
                                    <div className="guide-detail-empty">
                                        <h2>Nội dung đang được cập nhật</h2>
                                        <p>
                                            EverSprout đang hoàn thiện bài hướng dẫn này.
                                            Bạn có thể xem thêm các bài viết khác trong cẩm nang.
                                        </p>

                                        <Link to="/guides">Xem các bài khác</Link>
                                    </div>
                                )}
                            </div>
                        </article>
                    )}
                </div>
            </main>

            <Footer/>
        </>
    );
}