export interface GuideSection {
    title: string;
    content: string[];
}

export interface Guide {
    id: number;
    title: string;
    desc: string;
    category: string;
    image: string;
    readTime: number;
    views: number;
    date: string;
    intro?: string;
    sections?: GuideSection[];
    tips?: string[];
}

export const guideCategories = [
    "Cây ăn trái",
    "Rau & thảo mộc",
    "Hoa kiểng",
    "Chăm sóc cơ bản"
];
