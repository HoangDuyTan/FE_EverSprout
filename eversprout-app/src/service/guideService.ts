import apiClient from "../api/apiClient.ts";
import {Guide} from "../data/guides.ts";

export async function getGuides() {
    const res = await apiClient.get<Guide[]>(`/guides`);
    return res.data;
}

export async function getGuideById(guideId: number) {
    const res = await apiClient.get<Guide>(`/guides/${guideId}`);
    return res.data;
}