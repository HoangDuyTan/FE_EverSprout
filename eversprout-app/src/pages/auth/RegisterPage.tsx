import {FormEvent, useState} from "react";
import {Link, useNavigate} from "react-router-dom";
import {
    AlertCircle,
    ArrowRight,
    CircleCheck,
    Eye,
    EyeOff,
    Leaf,
    Lock,
    Mail,
    Phone,
    User
} from "lucide-react";
import Header from "../../components/layout/Header";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import "../../styles/pages/auth/auth.css";
import {getUsers, createUser} from "../../service/userService";
import {isValidEmail, isValidPhone, normalizePhone, validatePassword} from "../../utils/authValidation";

export default function RegisterPage() {
    const navigate = useNavigate();
    const [fullName, setFullName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [agreePolicy, setAgreePolicy] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");
        setSuccessMessage("");

        if (fullName.trim().length < 2) {
            setError("Họ và tên phải có ít nhất 2 ký tự.");
            return;
        }

        if (!isValidPhone(phone)) {
            setError("Số điện thoại không hợp lệ (VD: 0901234567 hoặc +84901234567).");
            return;
        }

        if (!isValidEmail(email)) {
            setError("Vui lòng nhập địa chỉ Email đúng định dạng (VD: a@gmail.com).");
            return;
        }

        const passwordError = validatePassword(password);
        if (passwordError) {
            setError(passwordError);
            return;
        }

        if (!confirmPassword) {
            setError("Vui lòng xác nhận mật khẩu.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Mật khẩu xác nhận không trùng khớp.");
            return;
        }

        if (!agreePolicy) {
            setError("Vui lòng đồng ý với điều khoản & chính sách bảo hành cây sống của EverSprout.");
            return;
        }

        setLoading(true);
        try {
            const users = await getUsers();
            const emailExists = users.some((user) => user.email.toLowerCase() === email.trim().toLowerCase());
            const phoneExists = users.some((user) => normalizePhone(user.phone) === normalizePhone(phone));

            if (emailExists) {
                setError("Email này đã được đăng ký.");
                return;
            }

            if (phoneExists) {
                setError("Số điện thoại này đã được đăng ký.");
                return;
            }

            await createUser(
                fullName.trim(),
                email.trim().toLowerCase(),
                normalizePhone(phone),
                password
            );

            setSuccessMessage("Đăng ký thành công! Đang chuyển đến trang đăng nhập...");
            setTimeout(() => {
                navigate("/login");
            }, 1600);

        } catch {
            setError("Không thể đăng ký tài khoản. Vui lòng thử lại.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Header/>
            <Navbar/>
            <main className="auth-page">
                <div className="container">
                    <div className="auth-container">
                        <section className="auth-form-panel">
                            <div className="auth-tabs" role="tablist" aria-label="Chuyển đổi Đăng nhập và Đăng ký">
                                <Link to="/login" className="auth-tab">
                                    Đăng nhập
                                </Link>
                                <Link to="/register" className="auth-tab active">
                                    Đăng ký thành viên
                                </Link>
                            </div>

                            <div className="auth-header">
                                <h1>Tạo tài khoản mới</h1>
                            </div>

                            {error && (
                                <div className="auth-alert error" role="alert">
                                    <AlertCircle size={18} style={{flexShrink: 0, marginTop: 1}}/>
                                    <span>{error}</span>
                                </div>
                            )}

                            {successMessage && (
                                <div className="auth-alert success" role="status">
                                    <CircleCheck size={18} style={{flexShrink: 0, marginTop: 1}}/>
                                    <span>{successMessage}</span>
                                </div>
                            )}

                            <form className="auth-form" onSubmit={handleSubmit} noValidate>
                                <div className="auth-form-row">
                                    <div className="auth-field">
                                        <label htmlFor="register-fullname">
                                            <span>
                                                Họ và tên <span className="required">*</span>
                                            </span>
                                        </label>
                                        <div className="auth-input-wrapper">
                                            <span className="auth-input-icon">
                                                <User size={18}/>
                                            </span>
                                            <input
                                                id="register-fullname"
                                                type="text"
                                                placeholder="Nguyễn Văn A"
                                                value={fullName}
                                                onChange={(e) => {
                                                    setFullName(e.target.value);
                                                    setError("");
                                                }}
                                                autoComplete="name"
                                            />
                                        </div>
                                    </div>

                                    <div className="auth-field">
                                        <label htmlFor="register-phone">
                                            <span>
                                                Số điện thoại nhận cây <span className="required">*</span>
                                            </span>
                                        </label>
                                        <div className="auth-input-wrapper">
                                            <span className="auth-input-icon">
                                                <Phone size={18}/>
                                            </span>
                                            <input
                                                id="register-phone"
                                                type="tel"
                                                placeholder="0901 234 567"
                                                value={phone}
                                                onChange={(e) => {
                                                    setPhone(e.target.value);
                                                    setError("");
                                                }}
                                                autoComplete="tel"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="auth-field">
                                    <label htmlFor="register-email">
                                        <span>
                                            Địa chỉ Email <span className="required">*</span>
                                        </span>
                                    </label>
                                    <div className="auth-input-wrapper">
                                        <span className="auth-input-icon">
                                            <Mail size={18}/>
                                        </span>
                                        <input
                                            id="register-email"
                                            type="email"
                                            placeholder="vidu@gmail.com"
                                            value={email}
                                            onChange={(e) => {
                                                setEmail(e.target.value);
                                                setError("");
                                            }}
                                            autoComplete="email"
                                        />
                                    </div>
                                </div>

                                <div className="auth-form-row">
                                    <div className="auth-field">
                                        <label htmlFor="register-password">
                                            <span>
                                                Mật khẩu <span className="required">*</span>
                                            </span>
                                        </label>
                                        <div className="auth-input-wrapper">
                                            <span className="auth-input-icon">
                                                <Lock size={18}/>
                                            </span>
                                            <input
                                                id="register-password"
                                                type={showPassword ? "text" : "password"}
                                                placeholder="Tối thiểu 6 ký tự"
                                                value={password}
                                                onChange={(e) => {
                                                    setPassword(e.target.value);
                                                    setError("");
                                                }}
                                                autoComplete="new-password"
                                            />
                                            <button
                                                type="button"
                                                className="auth-password-toggle"
                                                onClick={() => setShowPassword((prev) => !prev)}
                                                aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                                                aria-pressed={showPassword}
                                            >
                                                {showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}
                                            </button>
                                        </div>

                                    </div>

                                    <div className="auth-field">
                                        <label htmlFor="register-confirm-password">
                                            <span>
                                                Xác nhận mật khẩu <span className="required">*</span>
                                            </span>
                                        </label>
                                        <div className="auth-input-wrapper">
                                            <span className="auth-input-icon">
                                                <Lock size={18}/>
                                            </span>
                                            <input
                                                id="register-confirm-password"
                                                type={showConfirmPassword ? "text" : "password"}
                                                placeholder="Nhập lại mật khẩu"
                                                value={confirmPassword}
                                                onChange={(e) => {
                                                    setConfirmPassword(e.target.value);
                                                    setError("");
                                                }}
                                                autoComplete="new-password"
                                            />
                                            <button
                                                type="button"
                                                className="auth-password-toggle"
                                                onClick={() => setShowConfirmPassword((prev) => !prev)}
                                                aria-label={showConfirmPassword ? "Ẩn mật khẩu xác nhận" : "Hiện mật khẩu xác nhận"}
                                                aria-pressed={showConfirmPassword}
                                            >
                                                {showConfirmPassword ? <EyeOff size={18}/> : <Eye size={18}/>}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                <p className="auth-field-hint">Mật khẩu 6–64 ký tự, gồm chữ và số, không chứa khoảng
                                    trắng.</p>
                                <div className="auth-checkbox-label">
                                    <input
                                        id="register-agree-policy"
                                        type="checkbox"
                                        checked={agreePolicy}
                                        onChange={(e) => {
                                            setAgreePolicy(e.target.checked);
                                            setError("");
                                        }}
                                    />
                                    <span>
                                        <label htmlFor="register-agree-policy">
                                            Tôi đã đọc và đồng ý với{" "}
                                        </label>
                                        <Link to="/dieu-khoan-dich-vu" target="_blank" rel="noopener noreferrer">
                                            Điều khoản dịch vụ
                                        </Link>
                                        {" "}và{" "}
                                        <Link to="/chinh-sach-bao-hanh" target="_blank" rel="noopener noreferrer">
                                            Chính sách bảo hành 1 đổi 1
                                        </Link>
                                        {" "}của EverSprout.
                                    </span>
                                </div>


                                <button type="submit" className="auth-submit-btn" disabled={loading}>
                                    <span>{loading ? "Đang đăng ký..." : "Đăng ký & Nhận ưu đãi 10%"}</span>
                                </button>
                            </form>

                            <div className="auth-footer-switch">
                                Đã có tài khoản thành viên EverSprout?
                                <Link to="/login">Đăng nhập ngay</Link>
                            </div>
                        </section>
                    </div>
                </div>
            </main>
            <Footer/>
        </>
    );
}
