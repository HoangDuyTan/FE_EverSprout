import apiClient from "../api/apiClient";

export interface AddressData {
    userId: number;
    receiver: string;
    phone: string;
    city: string;
    district: string;
    ward: string;
    street: string;
    isDefault: boolean;
}

export interface SavedAddress extends AddressData {
    id: number;
}

export async function getAddresses(userId: number) {
    const res = await apiClient.get<SavedAddress[]>("/addresses", {
        params: {userId: userId}
    });

    return res.data;
}

export async function createAddress(address: AddressData) {
    const res = await apiClient.post<SavedAddress>("/addresses", address);
    return res.data;
}

export async function updateAddress(id: number, address: AddressData) {
    const res = await apiClient.patch<SavedAddress>(`/addresses/${id}`, address);
    return res.data;
}

export async function deleteAddress(id: number) {
    await apiClient.delete(`/addresses/${id}`);
}

export async function updateAddressDefault(id: number, isDefault: boolean) {
    await apiClient.patch(`/addresses/${id}`, {
        isDefault: isDefault
    });
}