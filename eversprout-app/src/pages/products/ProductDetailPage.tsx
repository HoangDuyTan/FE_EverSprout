import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import Header from "../../components/layout/Header";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { fetchProductDetail } from "../../store/productSlice";
import ProductGallery from "./components/ProductGallery";
import "../../styles/pages/products/product-detail-page.css";
import ProductPurchase from "./components/ProductPurchase";

export default function ProductDetailPage() {
    const { id } = useParams();
    const dispatch = useAppDispatch();
    const { detail: product, detailLoading, detailError, detailId } = useAppSelector((state) => state.products);
    const productId = Number(id);
    const validId = Number.isSafeInteger(productId) && productId > 0;
    const loading = validId && (detailLoading || detailId !== productId);
    const error = validId ? detailError : "Không tìm thấy sản phẩm.";

    useEffect(() => {
        if (validId) {
            void dispatch(fetchProductDetail(productId));
        }
    }, [dispatch, productId, validId]);

    return (
        <>
            <Header/>
            <Navbar/>
            <main className="product-detail-page">
                <div className="container">
                    {loading ? (
                        <div>
                            <h2>Đang tải sản phẩm...</h2>
                        </div>
                    ) : error || !product ? (
                        <div>
                            <h2>{error || "Không tìm thấy sản phẩm"}</h2>
                            <Link to="/products"> Quay lại danh sách sản phẩm </Link>
                        </div>
                    ) : (
                        <>
                            <div className="product-detail-breadcrumb">
                                <Link to="/">Trang chủ</Link>
                                <span> / </span>
                                <Link to="/products">Sản phẩm</Link>
                                <span> / {product.name}</span>
                            </div>
                            <section className="product-detail-main">
                                <ProductGallery
                                    images={[{ src: product.image, label: "Tổng thể" }]}
                                    productName={product.name}
                                    tag={product.tag}
                                    origin={product.origin}
                                    propagation={product.propagation}
                                    ecology={product.ecology}
                                />

                                <ProductPurchase
                                    key={product.id}
                                    product={product}
                                />
                            </section>
                        </>
                    )}
                </div>
            </main>
            <Footer/>
        </>
    );
}
