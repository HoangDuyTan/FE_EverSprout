import { ArrowRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";

interface GrowingSpaceCardProps {
    icon: LucideIcon;
    title: string;
    description: string;
    category: string;
    countText: string;
}
export default function GrowingSpaceCard({
     icon: Icon,
     title,
     description,
     category,
     countText
 }: GrowingSpaceCardProps) {
    return (
        <article className="growing-space-card">
            <div className="growing-space-icon">
                <Icon size={23} />
            </div>
            <h3>{title}</h3>
            <p>{description}</p>
            <div className="growing-space-bottom">
                <span>{countText}</span>
                <Link to={`/products?category=${encodeURIComponent(category)}`} aria-label={`Khám phá ${title}`}>
                    <ArrowRight size={17} />
                </Link>
            </div>
        </article>
    );
}
