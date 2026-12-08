import apiClient from "../api/apiClient.ts";

export interface User {
    id: number;
    fullName: string;
    email: string;
    phone: string;
    password: string;
    birthday?: string;
    gender?: "male" | "female" | "other";
}

export async function getUsers() {
    const res = await apiClient.get<User[]>("/users");
    return res.data;
}

export async function createUser(fullName: string, email: string, phone: string, password: string) {
    const res = await apiClient.post("/users", {
        fullName: fullName,
        email: email,
        phone: phone,
        password: password,
        birthday: "",
        gender: "other"
    });
}

export async function getUserById(id: number) {
    const res = await apiClient.get<User>(`/users/${id}`);
    return res.data;
}

export async function updateUser(id: number, fullName: string, phone: string, birthday: string, gender: string) {
    const res = await apiClient.patch(`/users/${id}`, {
        fullName: fullName,
        phone: phone,
        birthday: birthday,
        gender: gender
    });

    return res.data;
}

export async function changePassword(id: number, currentPassword: string, newPassword: string) {
    const user = await getUserById(id);

    if (user.password !== currentPassword) {
        return false;
    }

    await apiClient.patch(`/users/${id}`, {
        password: newPassword
    });

    return true;
}

export async function resetPassword(id: number, newPassword: string) {
    const res = await apiClient.patch(`/users/${id}`, {
        password: newPassword
    });

    return res.data;
}