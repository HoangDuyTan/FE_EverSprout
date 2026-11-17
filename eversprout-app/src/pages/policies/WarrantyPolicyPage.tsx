import PolicyLayout from "./PolicyLayout";
import "../../styles/pages/policies/warrantyPolicy.css";

function WarrantyPolicyPage() {
    return (
        <PolicyLayout pageClass="es-warranty-policy" title="Chính sách bảo hành 1 đổi 1"
                      description="EverSprout cam kết đồng hành cùng khách hàng để mỗi sản phẩm đến tay đều đúng chất lượng."
        >
            <section>
                <h2>1. Cam kết bảo hành</h2>
                <p>
                    EverSprout hỗ trợ đổi 1 sản phẩm tương đương khi cây giống hoặc vật tư được xác nhận có lỗi thuộc
                    trách nhiệm của cửa hàng.
                </p>
            </section>
            <section>
                <h2>2. Thời hạn bảo hành</h2>
                <p>
                    Khách hàng có thể gửi yêu cầu trong vòng 7 ngày kể từ ngày nhận hàng. Với cây giống, nên ghi lại
                    tình trạng khi mở kiện hàng.
                </p>
            </section>
            <section>
                <h2>3. Điều kiện áp dụng</h2>
                <ul>
                    <li>Giao sai loại cây hoặc sai sản phẩm đã đặt.</li>
                    <li>Cây bị gãy, hư hỏng nghiêm trọng khi nhận.</li>
                    <li>Vật tư bị lỗi từ nhà cung cấp.</li>
                    <li>Có thông tin đơn hàng và bằng chứng phù hợp.</li>
                </ul>
            </section>
            <section>
                <h2>4. Trường hợp không áp dụng</h2>
                <ul>
                    <li>Cây hư hỏng do chăm sóc không phù hợp.</li>
                    <li>Sản phẩm bị tác động hoặc sửa đổi sau khi nhận.</li>
                    <li>Hao hụt tự nhiên không phải lỗi sản phẩm.</li>
                    <li>Không có đủ căn cứ xác minh lỗi.</li>
                </ul>
            </section>
            <section>
                <h2>5. Quy trình yêu cầu đổi hàng</h2>
                <ol>
                    <li>Liên hệ EverSprout và cung cấp mã đơn hàng.</li>
                    <li>Gửi hình ảnh hoặc video tình trạng sản phẩm.</li>
                    <li>Chờ cửa hàng kiểm tra và xác nhận điều kiện.</li>
                    <li>Thống nhất phương án nhận sản phẩm thay thế.</li>
                </ol>
            </section>
            <section>
                <h2>6. Chi phí và hỗ trợ đổi hàng</h2>
                <p>
                    Nếu lỗi thuộc trách nhiệm EverSprout, cửa hàng
                    chịu chi phí vận chuyển đổi hàng. Nếu sản phẩm
                    tương đương đã hết, hai bên sẽ thỏa thuận
                    phương án giải quyết phù hợp.
                </p>
            </section>
        </PolicyLayout>
    );
}

export default WarrantyPolicyPage;
