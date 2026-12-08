import {FormEvent, KeyboardEvent, useRef, useState} from "react";
import {Link, useNavigate} from "react-router-dom";
import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    CircleCheck,
    Eye,
    EyeOff,
    KeyRound,
    Lock,
    Mail,
    RefreshCw,
    ShieldCheck
} from "lucide-react";
import Header from "../../components/layout/Header";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import "../../styles/pages/auth/auth.css";
import {getUsers, resetPassword} from "../../service/userService";
import {isValidEmail, isValidPhone, normalizePhone, validatePassword} from "../../utils/authValidation";

type Step = 1 | 2 | 3;

function createDemoOtp() {
    return String(Math.floor(100000 + Math.random() * 900000));
}

export default function ForgotPasswordPage() {
    const navigate = useNavigate();

    const [step, setStep] = useState<Step>(1);
    const [contact, setContact] = useState("");
    const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState("");
    const [infoMessage, setInfoMessage] = useState("");

    const [userId, setUserId] = useState<number | null>(null);
    const [demoOtp, setDemoOtp] = useState("");
    const [otpVerified, setOtpVerified] = useState(false);
    const [loading, setLoading] = useState(false);
    const [finished, setFinished] = useState(false);

    const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

    const handleSendOtp = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");
        setInfoMessage("");
        setUserId(null);
        setDemoOtp("");
        setOtpVerified(false);

        const trimmed = contact.trim();

        if (!trimmed) {
            setError("Vui lòng nhập Email hoặc Số điện thoại.");
            return;
        }

        if (!isValidEmail(trimmed) && !isValidPhone(trimmed)) {
            setError("Định dạng Email hoặc Số điện thoại chưa hợp lệ.");
            return;
        }

        setLoading(true);

        try {
            const users = await getUsers();

            const user = users.find(
                (item) =>
                    item.email.toLowerCase() === trimmed.toLowerCase() ||
                    normalizePhone(item.phone) === normalizePhone(trimmed)
            );

            if (!user) {
                setError("Không tìm thấy tài khoản với Email/SĐT này.");
                return;
            }

            const code = createDemoOtp();

            setUserId(user.id);
            setDemoOtp(code);
            setOtp(["", "", "", "", "", ""]);
            setStep(2);

            setInfoMessage(
                `Mã OTP DEMO: ${code}. Mã chỉ hiển thị để thử nghiệm, không được gửi qua Email/SMS.`
            );
        } catch {
            setError("Không thể kết nối JSON Server. Vui lòng thử lại.");
        } finally {
            setLoading(false);
        }
    };

    const handleOtpChange = (index: number, value: string) => {
        const digit = value.replace(/\D/g, "").slice(-1);

        setOtp((previous) =>
            previous.map((item, i) => (i === index ? digit : item))
        );

        if (digit && index < 5) {
            otpRefs.current[index + 1]?.focus();
        }
    };

    const handleOtpKeyDown = (
        index: number,
        e: KeyboardEvent<HTMLInputElement>
    ) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            otpRefs.current[index - 1]?.focus();
        }
    };

    const handleVerifyOtp = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");
        setInfoMessage("");

        const code = otp.join("");

        if (code.length !== 6) {
            setError("Vui lòng nhập đầy đủ 6 chữ số.");
            return;
        }

        if (code !== demoOtp) {
            setError("Mã OTP demo không đúng.");
            return;
        }

        setOtpVerified(true);
        setStep(3);
        setInfoMessage("Mã demo khớp. Bạn có thể đặt mật khẩu mới.");
    };

    const handleResetPassword = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError("");
        setInfoMessage("");

        if (finished) {
            return;
        }

        const passwordError = validatePassword(newPassword);
        if (passwordError) {
            setError(passwordError);
            return;
        }

        if (!confirmPassword) {
            setError("Vui lòng nhập lại mật khẩu mới.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setError("Mật khẩu xác nhận không khớp.");
            return;
        }

        if (userId === null || !otpVerified) {
            setError("Bạn cần xác minh mã OTP demo trước khi đổi mật khẩu.");
            return;
        }

        setLoading(true);

        try {
            await resetPassword(userId, newPassword);

            localStorage.removeItem("eversprout-user-id");
            localStorage.removeItem("eversprout-logged-in");

            setFinished(true);

            setInfoMessage(
                "Đổi mật khẩu thành công! Đang chuyển đến trang Đăng nhập..."
            );

            setTimeout(() => {
                navigate("/login");
            }, 1500);
        } catch {
            setError("Không thể cập nhật mật khẩu. Vui lòng thử lại.");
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
                            <Link to="/login" className="auth-back-link">
                                <ArrowLeft size={15}/>
                                <span>Quay lại Đăng nhập</span>
                            </Link>

                            <div className="auth-header">
                                <span className="auth-header-eyebrow">
                                    <KeyRound
                                        size={14}
                                        style={{
                                            display: "inline",
                                            verticalAlign: "-2px",
                                            marginRight: 4
                                        }}
                                    />
                                    Khôi phục mật khẩu
                                </span>

                                <h1>Quên mật khẩu?</h1>

                                <p>
                                    Quy trình khôi phục mật khẩu mô phỏng bằng JSON Server.
                                    Mã OTP demo không được gửi qua Email hoặc SMS.
                                </p>
                            </div>

                            <div
                                className="auth-stepper"
                                aria-label="Tiến trình khôi phục mật khẩu"
                            >
                                <div
                                    className={`auth-step ${
                                        step === 1 ? "active" : "completed"
                                    }`}
                                >
                                    <span className="auth-step-circle">1</span>
                                    <span>Xác minh</span>
                                </div>

                                <div className="auth-step-line"/>

                                <div
                                    className={`auth-step ${
                                        step === 2 ? "active" : step > 2 ? "completed" : ""
                                    }`}
                                >
                                    <span className="auth-step-circle">2</span>
                                    <span>Mã OTP</span>
                                </div>

                                <div className="auth-step-line"/>

                                <div
                                    className={`auth-step ${
                                        step === 3 ? "active" : ""
                                    }`}
                                >
                                    <span className="auth-step-circle">3</span>
                                    <span>Mật khẩu mới</span>
                                </div>
                            </div>

                            {error && (
                                <div className="auth-alert error" role="alert">
                                    <AlertCircle
                                        size={18}
                                        style={{
                                            flexShrink: 0,
                                            marginTop: 1
                                        }}
                                    />
                                    <span>{error}</span>
                                </div>
                            )}

                            {infoMessage && (
                                <div
                                    className="auth-alert success"
                                    role="status"
                                >
                                    <CircleCheck
                                        size={18}
                                        style={{
                                            flexShrink: 0,
                                            marginTop: 1
                                        }}
                                    />
                                    <span>{infoMessage}</span>
                                </div>
                            )}

                            {step === 1 && (
                                <form className="auth-form" onSubmit={handleSendOtp} noValidate>
                                    <div className="auth-field">
                                        <label htmlFor="forgot-contact">
                                            <span>
                                                Email hoặc Số điện thoại đăng ký
                                                <span className="required"> *</span>
                                            </span>
                                        </label>

                                        <div className="auth-input-wrapper">
                                            <span className="auth-input-icon">
                                                <Mail size={18}/>
                                            </span>

                                            <input
                                                id="forgot-contact"
                                                type="text"
                                                placeholder="Nhập email hoặc số điện thoại"
                                                value={contact}
                                                onChange={(e) => {
                                                    setContact(e.target.value);
                                                    setError("");
                                                }}
                                                autoFocus
                                            />
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        className="auth-submit-btn"
                                        disabled={loading}
                                    >
                                        <span>{loading ? "Đang kiểm tra..." : "Tạo mã OTP demo"}</span>
                                        <ArrowRight size={18}/>
                                    </button>
                                </form>
                            )}

                            {step === 2 && (
                                <form className="auth-form" onSubmit={handleVerifyOtp} noValidate>
                                    <div className="auth-field">
                                        <label>
                                            <span>
                                                Nhập mã xác thực 6 chữ số
                                                <span className="required"> *</span>
                                            </span>
                                        </label>

                                        <div className="otp-inputs-grid">
                                            {otp.map((digit, index) => (
                                                <input
                                                    key={index}
                                                    ref={(el) => {
                                                        otpRefs.current[index] = el;
                                                    }}
                                                    type="text"
                                                    inputMode="numeric"
                                                    maxLength={1}
                                                    className="otp-input"
                                                    value={digit}
                                                    onChange={(e) =>
                                                        handleOtpChange(index, e.target.value)
                                                    }
                                                    onKeyDown={(e) =>
                                                        handleOtpKeyDown(index, e)
                                                    }
                                                    aria-label={`Chữ số OTP thứ ${index + 1}`}
                                                />
                                            ))}
                                        </div>
                                    </div>

                                    <div className="otp-resend-row">
                                        <span>Muốn tạo mã demo khác?</span>

                                        <button type="button" className="otp-resend-btn" onClick={() => {
                                            const code = createDemoOtp();

                                            setDemoOtp(code);
                                            setOtp(["", "", "", "", "", ""]);
                                            setOtpVerified(false);
                                            setError("");
                                            setInfoMessage(`Mã OTP DEMO mới: ${code}. Mã cũ không còn hiệu lực.`);
                                        }}
                                        >
                                            <RefreshCw
                                                size={13}
                                                style={{
                                                    display: "inline",
                                                    verticalAlign: "-2px",
                                                    marginRight: 4
                                                }}
                                            />
                                            Tạo mã khác
                                        </button>
                                    </div>

                                    <div className="auth-form-row">
                                        <button
                                            type="button"
                                            className="auth-secondary-btn"
                                            onClick={() => {
                                                setStep(1);
                                                setUserId(null);
                                                setDemoOtp("");
                                                setOtp(["", "", "", "", "", ""]);
                                                setOtpVerified(false);
                                                setError("");
                                                setInfoMessage("");
                                            }}
                                        >
                                            Đổi Email / SĐT
                                        </button>

                                        <button type="submit" className="auth-submit-btn">
                                            <span>Xác nhận mã OTP</span>
                                            <ShieldCheck size={18}/>
                                        </button>
                                    </div>
                                </form>
                            )}

                            {step === 3 && (
                                <form className="auth-form" onSubmit={handleResetPassword} noValidate>
                                    <div className="auth-field">
                                        <label htmlFor="forgot-new-password">
                                            <span>
                                                Mật khẩu mới
                                                <span className="required"> *</span>
                                            </span>
                                        </label>

                                        <div className="auth-input-wrapper">
                                            <span className="auth-input-icon">
                                                <Lock size={18}/>
                                            </span>

                                            <input
                                                id="forgot-new-password"
                                                type={
                                                    showNewPassword ? "text" : "password"
                                                }
                                                placeholder="Nhập mật khẩu mới (ít nhất 6 ký tự)"
                                                value={newPassword}
                                                onChange={(e) => {
                                                    setNewPassword(e.target.value);
                                                    setError("");
                                                }}
                                                autoFocus
                                                autoComplete="new-password"
                                            />

                                            <button type="button" className="auth-password-toggle" onClick={() =>
                                                setShowNewPassword((prev) => !prev)
                                            }
                                                    aria-label={
                                                        showNewPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"
                                                    }
                                                    aria-pressed={showNewPassword}
                                            >
                                                {showNewPassword
                                                    ? <EyeOff size={18}/>
                                                    : <Eye size={18}/>}
                                            </button>
                                        </div>
                                        <p className="auth-field-hint">6–64 ký tự, gồm chữ và số, không chứa khoảng trắng.</p>
                                    </div>

                                    <div className="auth-field">
                                        <label htmlFor="forgot-confirm-password">
                                            <span>
                                                Xác nhận mật khẩu mới
                                                <span className="required"> *</span>
                                            </span>
                                        </label>

                                        <div className="auth-input-wrapper">
                                            <span className="auth-input-icon">
                                                <Lock size={18}/>
                                            </span>

                                            <input
                                                id="forgot-confirm-password"
                                                type={
                                                    showConfirmPassword ? "text" : "password"
                                                }
                                                placeholder="Nhập lại mật khẩu mới"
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

                                    <button type="submit" className="auth-submit-btn" disabled={loading || finished}>
                                        <span>{loading ? "Đang cập nhật..." : "Hoàn tất đặt lại mật khẩu"}</span>
                                        <ArrowRight size={18}/>
                                    </button>
                                </form>
                            )}

                            <div className="auth-footer-switch">
                                Bạn chưa có tài khoản?
                                <Link to="/register">
                                    Đăng ký thành viên
                                </Link>
                            </div>
                        </section>
                    </div>
                </div>
            </main>

            <Footer/>
        </>
    );
}