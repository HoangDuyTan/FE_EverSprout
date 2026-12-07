import {useMemo, useState, useEffect} from "react";
import {Link,useSearchParams} from "react-router-dom";

import Header from "../../components/layout/Header";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";

import ProductToolbar from "./components/ProductToolbar";
import ProductSidebar from "./components/ProductSidebar";
import ProductGrid from "./components/ProductGrid";
import Pagination from "../../components/common/Pagination";

import type {Product} from "../../data/products";
import {getProducts} from "../../service/productService";
import {categoryGroups} from "../../data/categoryGroups";

import "../../styles/pages/products/product-listing-page.css";

const PRODUCTS_PER_PAGE = 6;

export default function ProductListingPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const searchParam = searchParams.get("search") || "";
    const categoryParam = searchParams.get("category") || "";
    const groupParam = searchParams.get("group") || "";
    const activeGroup = categoryGroups.find((group) => group.id === groupParam);

    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
    const [priceRange, setPriceRange] = useState("all");
    const [stockStatus, setStockStatus] = useState("all");
    const [ratingFilter, setRatingFilter] = useState("all");
    const [sortOption, setSortOption] = useState("best-selling");
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        getProducts()
            .then((data) => {
                setProducts(data);
            })
            .catch(() => {
                setError("Không thể tải danh sách sản phẩm.");
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    useEffect(() => {
        setSearchTerm(searchParam);
        if (categoryParam) {
            setSelectedCategories([categoryParam]);
        } else {
            setSelectedCategories([]);
        }
        setCurrentPage(1);
    }, [searchParam, categoryParam]);

    useEffect(() => {
        setCurrentPage(1);
    }, [groupParam]);


    const filteredProducts = useMemo(() => {
        let res = [...products];

        if (groupParam) {
            res = res.filter((product) => product.categoryGroup === groupParam);
        }

        if (searchTerm.trim()) {
            const keyword = searchTerm.toLowerCase();

            res = res.filter((product) =>
                product.name.toLowerCase().includes(keyword) ||
                product.scientificName.toLowerCase().includes(keyword) ||
                product.origin.toLowerCase().includes(keyword)
            );
        }

        // Filter
        if (selectedCategories.length > 0) {
            res = res.filter((product) => selectedCategories.includes(product.category));
        }

        if (priceRange === "under-30000") {
            res = res.filter((product) => product.price < 30000);
        }

        if (priceRange === "30000-60000") {
            res = res.filter((product) => product.price >= 30000 && product.price <= 60000);
        }

        if (priceRange === "60000-100000") {
            res = res.filter((product) => product.price > 60000 && product.price <= 100000);
        }

        if (priceRange === "over-100000") {
            res = res.filter((product) => product.price > 100000);
        }

        if (stockStatus === "in-stock") {
            res = res.filter((product) => product.stock > 50);
        }

        if (stockStatus === "low-stock") {
            res = res.filter((product) => product.stock > 0 && product.stock <= 50);
        }

        if (ratingFilter === "4.8-plus") {
            res = res.filter((product) => product.rating >= 4.8);
        }

        if (ratingFilter === "5-star") {
            res = res.filter((product) => product.rating === 5);
        }

        // Sort
        if (sortOption === "best-selling") {
            res.sort((a, b) => b.sold - a.sold);
        }

        if (sortOption === "price-asc") {
            res.sort((a, b) => a.price - b.price);
        }

        if (sortOption === "price-desc") {
            res.sort((a, b) => b.price - a.price);
        }

        if (sortOption === "rating") {
            res.sort((a, b) => b.rating - a.rating);
        }

        if (sortOption === "newest") {
            res.sort((a, b) => b.id - a.id);
        }

        return res;
    }, [
        products,
        groupParam,
        searchTerm,
        selectedCategories,
        priceRange,
        stockStatus,
        ratingFilter,
        sortOption
    ]);


    const totalPages = Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE);
    const safePage = Math.min(currentPage, Math.max(1, totalPages));
    const startIndex = (safePage - 1) * PRODUCTS_PER_PAGE;

    const currentProducts = filteredProducts.slice(startIndex, startIndex + PRODUCTS_PER_PAGE);

    const handleSearchChange = (value: string) => {
        setSearchTerm(value);
        setCurrentPage(1);
    };

    const handleSortChange = (value: string) => {
        setSortOption(value);
        setCurrentPage(1);
    };

    const handleCategoryChange = (category: string) => {
        setSelectedCategories((current) => {
            if (current.includes(category)) {
                return current.filter(
                    (item) => item !== category
                );
            }

            return [...current, category];
        });

        setCurrentPage(1);
    };

    const handlePriceChange = (value: string) => {
        setPriceRange(value);
        setCurrentPage(1);
    };

    const handleStockChange = (value: string) => {
        setStockStatus(value);
        setCurrentPage(1);
    };

    const handleRatingChange = (value: string) => {
        setRatingFilter(value);
        setCurrentPage(1);
    };

    const handleRemoveGroup = () => {
        const updated = new URLSearchParams(searchParams);
        updated.delete("group");

        setSearchParams(updated);
        setCurrentPage(1);
    };


    const handleResetFilters = () => {
        setSearchTerm("");
        setSelectedCategories([]);
        setPriceRange("all");
        setStockStatus("all");
        setRatingFilter("all");
        setSortOption("best-selling");
        setCurrentPage(1);
        setSearchParams({});
    };

    return (
        <>
            <Header/>
            <Navbar/>

            <main className="product-listing-page">
                <div className="container">
                    <div className="product-page-heading">
                        <div>
                            <span className="product-page-label">
                                {activeGroup ? "Danh mục sản phẩm" : "Danh sách cây giống"}
                            </span>
                            <h1>
                                {activeGroup  ? activeGroup.title : "Cây giống khỏe thuần chủng F1"}
                            </h1>
                        </div>

                        <span className="product-count">{loading ? "Đang tải..." : `${filteredProducts.length} sản phẩm`}</span>
                    </div>

                    {groupParam && activeGroup && (
                        <div className="product-group-active">
                            <span> Đang xem nhóm: <strong>{activeGroup.title}</strong> </span>
                            <button type="button" onClick={handleRemoveGroup}> Bỏ nhóm </button>
                        </div>
                    )}


                    <ProductToolbar
                        searchTerm={searchTerm}
                        sortOption={sortOption}
                        onSearchChange={handleSearchChange}
                        onSortChange={handleSortChange}
                    />

                    <div className="product-page-content">
                        <ProductSidebar
                            selectedCategories={selectedCategories}
                            priceRange={priceRange}
                            stockStatus={stockStatus}
                            ratingFilter={ratingFilter}
                            onCategoryChange={handleCategoryChange}
                            onPriceChange={handlePriceChange}
                            onStockChange={handleStockChange}
                            onRatingChange={handleRatingChange}
                            onReset={handleResetFilters}
                        />

                        <div className="product-page-main">
                            {loading ? (
                                <div className="product-empty"> Đang tải sản phẩm... </div>
                            ) : error ? (
                                <div className="product-empty">{error}</div>
                            ) : groupParam && !activeGroup ? (
                                <div className="product-empty">
                                    <p>Nhóm danh mục không tồn tại.</p>
                                    <Link to="/categories">Quay về trang Danh mục</Link>
                                </div>
                            ) : filteredProducts.length === 0 ? (
                                <div className="product-empty">
                                    <p>Không tìm thấy sản phẩm phù hợp.</p>
                                    <button type="button" onClick={handleResetFilters}> Xóa bộ lọc </button>
                                </div>
                            ) : (
                                <>
                                    <ProductGrid products={currentProducts} />
                                    <Pagination page={safePage} totalPages={totalPages} onChange={setCurrentPage} />
                                </>
                            )}

                        </div>
                    </div>
                </div>
            </main>

            <Footer/>
        </>
    );
}
