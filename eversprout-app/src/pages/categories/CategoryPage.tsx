import Header from "../../components/layout/Header";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import CategoryHero from "./components/CategoryHero";
import GrowingSpaceSection from "./components/GrowingSpaceSection";
import CategoryGrid from "./components/CategoryGrid";
import SeasonalBanner from "./components/SeasonalBanner";
import QualityCommitments from "./components/QualityCommitments";
import CategoryConsultation from "./components/CategoryConsultation";

import "../../styles/pages/categories/category-page.css";

export default function CategoryPage() {
    return (
        <>
            <Header />
            <Navbar />

            <main className="category-page">
                <div className="container">
                    <CategoryHero />
                    <GrowingSpaceSection />
                    <CategoryGrid />
                    <SeasonalBanner />
                    <QualityCommitments />
                    <CategoryConsultation />
                </div>
            </main>

            <Footer />
        </>
    );
}
