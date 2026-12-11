const VNPAY_TMN_CODE = import.meta.env.VITE_VNPAY_TMN_CODE || "XIRJ44TM";
const VNPAY_HASH_SECRET =
    import.meta.env.VITE_VNPAY_HASH_SECRET || "QGKZDADPVGMSKHXJZKMDXSMLLZVUDLKL";
const VNPAY_URL =
    import.meta.env.VITE_VNPAY_URL || "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";

function formatVnpayDate(date: Date): string {
    const pad = (n: number) => String(n).padStart(2, "0");
    return (
        date.getFullYear().toString() +
        pad(date.getMonth() + 1) +
        pad(date.getDate()) +
        pad(date.getHours()) +
        pad(date.getMinutes()) +
        pad(date.getSeconds())
    );
}

function encodeVnpayValue(value: string): string {
    return encodeURIComponent(value).replace(/%20/g, "+");
}

async function hmacSha512(secret: string, data: string): Promise<string> {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
        "raw",
        encoder.encode(secret),
        { name: "HMAC", hash: "SHA-512" },
        false,
        ["sign"]
    );
    const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
    return Array.from(new Uint8Array(signature))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
}

export async function createVnpayPaymentUrl(params: {
    orderCode: string;
    amount: number;
    returnUrl: string;
}): Promise<string> {
    const now = new Date();
    const expire = new Date(now.getTime() + 15 * 60 * 1000);

    const vnpParams: Record<string, string> = {
        vnp_Version: "2.1.0",
        vnp_Command: "pay",
        vnp_TmnCode: VNPAY_TMN_CODE,
        vnp_Amount: String(Math.round(params.amount * 100)),
        vnp_CurrCode: "VND",
        vnp_TxnRef: `${params.orderCode}_${now.getTime()}`,
        vnp_OrderInfo: `Thanh toan don hang ${params.orderCode}`,
        vnp_OrderType: "other",
        vnp_Locale: "vn",
        vnp_ReturnUrl: params.returnUrl,
        vnp_IpAddr: "127.0.0.1",
        vnp_CreateDate: formatVnpayDate(now),
        vnp_ExpireDate: formatVnpayDate(expire)
    };

    const sortedKeys = Object.keys(vnpParams).sort();
    const signData = sortedKeys
        .map((key) => `${encodeVnpayValue(key)}=${encodeVnpayValue(vnpParams[key])}`)
        .join("&");

    const secureHash = await hmacSha512(VNPAY_HASH_SECRET, signData);
    return `${VNPAY_URL}?${signData}&vnp_SecureHash=${secureHash}`;
}

export async function verifyVnpayReturn(searchParams: URLSearchParams): Promise<boolean> {
    const receivedHash = searchParams.get("vnp_SecureHash");
    if (!receivedHash) return false;

    const vnpParams: Record<string, string> = {};
    searchParams.forEach((value, key) => {
        if (key.startsWith("vnp_") && key !== "vnp_SecureHash" && key !== "vnp_SecureHashType") {
            vnpParams[key] = value;
        }
    });

    const sortedKeys = Object.keys(vnpParams).sort();
    const signData = sortedKeys
        .map((key) => `${encodeVnpayValue(key)}=${encodeVnpayValue(vnpParams[key])}`)
        .join("&");

    const expectedHash = await hmacSha512(VNPAY_HASH_SECRET, signData);
    return expectedHash.toLowerCase() === receivedHash.toLowerCase();
}
