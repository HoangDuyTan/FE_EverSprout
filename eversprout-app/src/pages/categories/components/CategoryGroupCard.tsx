import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { Product } from "../../../data/products";
import type { CategoryGroup } from "../../../data/categoryGroups";

interface Props {
    group: CategoryGroup;
    products: Product[];
}

export default function CategoryGroupCard({ group, products }: Props) {
    const Icon = group.icon;
    //Tìm đúng sp thuộc nhóm
    const groupProducts = products.filter((product) => product.categoryGroup === group.id);
    const image = groupProducts[0]?.image; //lấy ảnh

    return (
        <article className="category-group-card">
            <div className="category-group-header">
                <div className="category-group-icon">
                    <Icon size={24} />
                </div>
                <div className="category-group-title">
                    <div className="category-group-labels">
                        <span>{groupProducts.length} sản phẩm</span>
                        <small>{group.subtitle}</small>
                    </div>
                    <h3>{group.title}</h3>
                </div>
            </div>

            <div className="category-group-image">
                {image ? (
                    <>
                        <img src={image} alt={group.title} loading="lazy"/>
                        <span className="category-group-image-label">  {group.subtitle}</span>
                    </>
                ):( <span className="category-group-image-empty"> Chưa có hình ảnh </span> )}
            </div>

            <p className="category-group-description">
                {group.description}
            </p>
            <div className="category-group-tags">
                {groupProducts.slice(0, 4).map((product) => (
                    <span key={product.id}>{product.name}</span>
                ))}
                {groupProducts.length > 4 && (
                    <span>+{groupProducts.length - 4} sản phẩm</span>
                )}
            </div>
            <Link className="category-group-link" to={`/products?group=${group.id}`}>
                {group.buttonText}
                <ArrowRight size={16} />
            </Link>
        </article>
    );
}
