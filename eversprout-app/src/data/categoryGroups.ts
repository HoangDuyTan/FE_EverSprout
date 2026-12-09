import {Apple,Sprout,Flower2,Leaf,Package,Wrench} from "lucide-react";
import type {LucideIcon} from "lucide-react";
import type {CategoryGroupId} from "./products";

export interface CategoryGroup {
    id: CategoryGroupId;
    title: string;
    subtitle: string;
    description: string;
    buttonText: string;
    icon: LucideIcon;
}

export const categoryGroups: CategoryGroup[] = [
    {
        id: "fruit",
        title: "Cây giống ăn trái F1 thuần chủng",
        subtitle: "Giống cây ăn trái",
        description: "Các giống cây ăn trái được tuyển chọn cho khu vườn.",
        buttonText: "Xem cây ăn trái",
        icon: Apple
    },
    {
        id: "vegetables",
        title: "Cây rau giống & rau hữu cơ",
        subtitle: "Rau giống mầm khỏe",
        description: "Các loại rau giống phục vụ trồng tại nhà.",
        buttonText: "Khám phá rau giống",
        icon: Sprout
    },
    {
        id: "ornamental",
        title: "Hoa kiểng & cây cảnh",
        subtitle: "Cảnh quan sân vườn",
        description: "Hoa kiểng và cây trang trí không gian xanh.",
        buttonText: "Xem hoa kiểng",
        icon: Flower2
    },
    {
        id: "herbs",
        title: "Dược liệu, gia vị & thảo mộc",
        subtitle: "Thảo mộc tự nhiên",
        description: "Các loại cây gia vị và thảo mộc.",
        buttonText: "Xem thảo mộc",
        icon: Leaf
    },
    {
        id: "soil",
        title: "Đất trồng & phân bón hữu cơ",
        subtitle: "Vật tư hữu cơ",
        description: "Phân bón và chế phẩm hỗ trợ chăm sóc cây.",
        buttonText: "Xem phân bón",
        icon: Package
    },
    {
        id: "tools",
        title: "Dụng cụ & vật tư làm vườn",
        subtitle: "Tiện ích nhà vườn",
        description: "Các dụng cụ hỗ trợ chăm sóc cây trồng.",
        buttonText: "Xem dụng cụ",
        icon: Wrench
    }
];
