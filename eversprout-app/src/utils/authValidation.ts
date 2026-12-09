export function normalizePhone(phone: string) : string {
    const digits = phone.replace(/[\s.+()-]/g, "");
    return digits.startsWith("84") && digits.length === 11
        ? "0" + digits.slice(2)
        : digits;
}

export function isValidPhone(phone: string) : boolean {
    // Số di động Việt Nam: 03, 05, 07, 08, 09 hoặc dạng +84.
    if (!/^\+?[0-9\s().-]+$/.test(phone.trim())) return false;
    return /^0[35789]\d{8}$/.test(normalizePhone(phone));
}

export function isValidEmail(email: string) : boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function validatePassword(password: string) : string {
    if (!password) return "Vui lòng nhập mật khẩu.";
    if (password.length < 6) return "Mật khẩu phải có ít nhất 6 ký tự.";
    if (password.length > 64) return "Mật khẩu không được vượt quá 64 ký tự.";
    if (/\s/.test(password)) return "Mật khẩu không được chứa khoảng trắng.";
    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
        return "Mật khẩu phải có ít nhất 1 chữ cái và 1 chữ số.";
    }
    return "";
}
