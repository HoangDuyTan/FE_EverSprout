import Header from "../../components/layout/Header";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import CategoryHero from "./components/CategoryHero";
import GrowingSpaceSection from "./components/GrowingSpaceSection";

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
                </div>
            </main>

            <Footer />
        </>
    );
}
