import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import HomePage from "./pages/home/HomePage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage";
import ProductListingPage from "./pages/products/ProductListingPage.tsx";
import AboutPage from "./pages/about/AboutPage.tsx";
import GuidePage from "./pages/guides/GuidePage.tsx";
import GuideDetailPage from "./pages/guides/GuideDetailPage.tsx";
import ContactPage from "./pages/contact/ContactPage.tsx";
import NotificationHost from "./components/common/NotificationHost";
import ChatbotWidget from "./components/common/ChatbotWidget.tsx";
import CartPage from "./pages/cart/CartPage";
import ProductDetailPage from "./pages/products/ProductDetailPage";
import FavoritesPage from "./pages/favorites/FavoritesPage";
import PaymentPage from "./pages/payment/PaymentPage.tsx";
import ProfilePage from "./pages/profile/ProfilePage.tsx";
import CategoryPage from "./pages/categories/CategoryPage";
import WarrantyPolicyPage from "./pages/policies/WarrantyPolicyPage";
import TermsOfServicePage from "./pages/policies/TermsOfServicePage";
import ScrollToTop from "./components/common/ScrollToTop";

import "./styles/globals.css";

function App() {
    return (
        <BrowserRouter>
            <ScrollToTop />
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/signup" element={<RegisterPage />} />
                <Route path="/sign-in" element={<LoginPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />

                <Route path="/products" element={<ProductListingPage/>} />
                <Route path="/categories" element={<CategoryPage />} />
                <Route path="/products/:id" element={<ProductDetailPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/favorites" element={<FavoritesPage />} />
                <Route path="/about" element={<AboutPage/>}/>
                <Route path="/guides" element={<GuidePage/>}/>
                <Route path="/guides/:id" element={<GuideDetailPage/>}/>
                <Route path="/contact" element={<ContactPage/>}/>
                <Route path="/payment" element={<PaymentPage/>}/>
                <Route path="/profile" element={<ProfilePage/>}/>
                <Route path="/chinh-sach-bao-hanh" element={<WarrantyPolicyPage />}/>
                <Route path="/dieu-khoan-dich-vu" element={<TermsOfServicePage />}/>
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>

            <ChatbotWidget/>
            <NotificationHost/>
        </BrowserRouter>
    );
}

export default App;
