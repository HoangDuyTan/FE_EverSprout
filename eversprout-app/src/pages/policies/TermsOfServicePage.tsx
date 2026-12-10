import {Link} from "react-router-dom";
import PolicyLayout from "./PolicyLayout";
import "../../styles/pages/policies/termsOfService.css";

function TermsOfServicePage() {
    return (
        <PolicyLayout pageClass="es-terms-policy" title="Điều khoản dịch vụ"
                      description="Vui lòng đọc kỹ các điều khoản trước khi đăng ký tài khoản và sử dụng dịch vụ tại EverSprout.">
            <section>
                <h2>1. Giới thiệu và chấp nhận điều khoản</h2>
                <p>
                    EverSprout là website cung cấp cây giống, vật tư nông nghiệp và các sản phẩm hỗ trợ trồng trọt. Khi
                    đăng ký tài khoản, người dùng xác nhận đã đọc và đồng ý với các điều khoản dịch vụ được công bố trên
                    website.
                </p>
            </section>
            <section>
                <h2>2. Đăng ký và quản lý tài khoản</h2>
                <ul>
                    <li>Cung cấp thông tin đăng ký chính xác.</li>
                    <li>Bảo mật mật khẩu và thông tin đăng nhập.</li>
                    <li>Không sử dụng tài khoản của người khác trái phép.</li>
                    <li>Thông báo khi phát hiện tài khoản bị truy cập bất thường.</li>
                </ul>
            </section>
            <section>
                <h2>3. Thông tin sản phẩm</h2>
                <p>
                    EverSprout cung cấp thông tin về tên sản phẩm, giá bán, đặc điểm, nguồn gốc và tình trạng hàng hóa
                    để hỗ trợ khách hàng lựa chọn.
                </p>
                <p>
                    Do đặc điểm sinh trưởng tự nhiên, cây giống thực tế có thể khác biệt nhỏ về hình dáng, chiều cao
                    hoặc màu sắc so với hình ảnh minh họa.
                </p>
            </section>
            <section>
                <h2>4. Đặt hàng và thanh toán</h2>
                <ul>
                    <li>Kiểm tra sản phẩm và số lượng trước khi đặt hàng.</li>
                    <li>Cung cấp địa chỉ và thông tin liên hệ chính xác.</li>
                    <li>Kiểm tra tổng tiền và phương thức thanh toán.</li>
                    <li>Đơn hàng được xử lý theo trạng thái xác nhận của hệ thống.</li>
                </ul>
            </section>
            <section>
                <h2>5. Bảo hành và đổi sản phẩm</h2>
                <p>
                    Khách hàng có thể yêu cầu hỗ trợ khi sản phẩm giao không đúng mô tả hoặc phát sinh lỗi thuộc trách
                    nhiệm của cửa hàng.
                </p>
                <p>
                    Vui lòng tham khảo
                    {" "}
                    <Link to="/chinh-sach-bao-hanh">Chính sách bảo hành 1 đổi 1</Link>
                    {" "}
                    để biết thêm điều kiện và quy trình áp dụng.
                </p>
            </section>
            <section>
                <h2>6. Thông tin cá nhân</h2>
                <p>
                    Thông tin người dùng cung cấp được sử dụng để hỗ trợ quản lý tài khoản, liên hệ và xử lý các yêu cầu
                    trên website. Việc thu thập và xử lý dữ liệu cá nhân phải tuân thủ quy định pháp luật hiện hành.
                </p>
            </section>
            <section>
                <h2>7. Trách nhiệm của người dùng</h2>
                <ul>
                    <li>Không cung cấp thông tin giả mạo.</li>
                    <li>Không thực hiện hành vi gian lận khi mua hàng.</li>
                    <li>Không truy cập trái phép vào hệ thống.</li>
                    <li>Không gây ảnh hưởng đến hoạt động của website.</li>
                </ul>
            </section>
            <section>
                <h2>8. Thay đổi điều khoản và hỗ trợ</h2>
                <p>
                    EverSprout có thể cập nhật điều khoản dịch vụ khi cần thiết và công bố nội dung thay đổi trên
                    website. Các thay đổi không làm mất quyền lợi mà người tiêu dùng được pháp luật bảo vệ.
                </p>
                <p>
                    Nếu có thắc mắc, khách hàng có thể liên hệ EverSprout để được giải đáp và hỗ trợ.
                </p>
            </section>
        </PolicyLayout>
    );
}

export default TermsOfServicePage;
