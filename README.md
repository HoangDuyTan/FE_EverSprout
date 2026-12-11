# EverSprout – Website thương mại điện tử cây giống

**EverSprout** là đồ án nhóm môn **Frontend**, xây dựng website mua sắm cây giống và cung cấp thông tin chăm sóc cây. Dự án tập trung vào giao diện, trải nghiệm người dùng, xử lý trạng thái và tích hợp **Fake API**; không yêu cầu tự phát triển backend thương mại điện tử.

## 1. Công nghệ sử dụng

| Công nghệ | Vai trò |
| --- | --- |
| React + TypeScript | Xây dựng giao diện theo component, quản lý trạng thái và kiểm tra kiểu dữ liệu |
| Vite | Môi trường phát triển và đóng gói ứng dụng |
| React Router DOM | Điều hướng giữa các trang |
| Axios | Gọi API từ frontend |
| JSON Server | Giả lập REST API và lưu dữ liệu vào `db.json` |
| CSS + Tailwind CSS | Thiết kế giao diện, responsive |
| Lucide React | Bộ biểu tượng giao diện |
| Concurrently | Khởi động nhiều tiến trình trong một terminal |
| FastAPI + Groq + Multilingual E5 | Chatbot tư vấn AI/RAG **mở rộng**, tách khỏi Fake API của website |

## 2. Chức năng chính

- **Trang chủ:** giới thiệu cửa hàng, danh mục và sản phẩm nổi bật.
- **Sản phẩm:** danh sách, tìm kiếm, lọc, sắp xếp, phân trang và xem chi tiết sản phẩm.
- **Danh mục:** duyệt sản phẩm theo nhóm cây giống.
- **Tài khoản:** đăng ký, đăng nhập, quên/đổi mật khẩu theo cơ chế mô phỏng phục vụ đồ án.
- **Hồ sơ:** cập nhật thông tin cá nhân, quản lý địa chỉ nhận hàng.
- **Giỏ hàng:** thêm sản phẩm, cập nhật số lượng, xóa sản phẩm; dữ liệu giỏ hàng được quản lý qua JSON Server theo người dùng.
- **Thanh toán và đơn hàng:** thanh toán khi nhận hàng (COD), mô phỏng VNPAY sandbox, tạo đơn hàng, xem lịch sử và hủy đơn theo chức năng đã triển khai.
- **Cẩm nang trồng trọt:** xem danh sách, tìm kiếm/lọc và đọc chi tiết bài viết từ Fake API.
- **Liên hệ:** gửi yêu cầu hỗ trợ và lưu vào JSON Server.
- **Chính sách:** trang chính sách bảo hành và điều khoản dịch vụ.
- **Yêu thích:** lưu trên `localStorage` của trình duyệt (chức năng bổ sung, chưa đồng bộ giữa các thiết bị).
- **Chatbot AI:** tư vấn sản phẩm/chăm sóc cây qua Groq và RAG; cần cấu hình Python cùng API key riêng.

> Đây là website **dành cho khách hàng**; dự án không xây dựng trang quản trị (Admin).

## 3. Kiến trúc và dữ liệu

Luồng xử lý chính:

```text
React + TypeScript
        ↓ Axios
     JSON Server (http://127.0.0.1:3001)
        ↓
      db.json
```

Các collection Fake API hiện có:

| Collection | Ví dụ thao tác |
| --- | --- |
| `products` | `GET /products`, `GET /products/:id` |
| `guides` | `GET /guides`, `GET /guides/:id` |
| `users` | `GET /users`, `POST /users`, `PATCH /users/:id` |
| `addresses` | `GET`, `POST`, `PATCH`, `DELETE /addresses` |
| `cartItems` | `GET`, `POST`, `PATCH`, `DELETE /cartItems` |
| `orders` | `GET /orders`, `POST /orders`, `PATCH /orders/:id` |
| `contacts` | `POST /contacts` |

JSON Server không phải backend sản xuất. Những thay đổi qua API sẽ được ghi vào file `eversprout-app/db.json` trên máy chạy JSON Server. **Không cần trang Admin** để kiểm tra các bản ghi này; có thể mở endpoint bằng trình duyệt hoặc xem `db.json`.

Chatbot AI sử dụng một luồng **riêng**:

```text
ChatbotWidget (React) → FastAPI (:8000) → Groq API
                               └→ tìm kiếm paper bằng E5/RAG
```

## 4. Cấu trúc thư mục chính

```text
FE_EverSprout/
├── README.md                    # Hướng dẫn toàn dự án
└── eversprout-app/
    ├── src/
    │   ├── api/                 # Axios client
    │   ├── components/          # Component dùng lại
    │   ├── pages/               # Các trang của website
    │   ├── service/             # Hàm gọi JSON Server
    │   ├── styles/              # CSS
    │   ├── data/                # Kiểu dữ liệu, cấu hình UI và tiện ích
    │   └── App.tsx              # Khai báo route
    ├── ai/                       # FastAPI + Groq + RAG 
    ├── scripts/start-ai.cjs      # Script khởi động Python AI
    ├── db.json                   # Dữ liệu Fake API
    ├── package.json
    └── vite.config.js
```

## 5. Cài đặt và chạy website

### Yêu cầu

- Node.js và npm (khuyến nghị dùng phiên bản Node.js LTS tương thích Vite 8).
- **Chỉ khi chạy AI:** Python 3.12 và API key Groq hợp lệ.

### Bước 1 – Tải source và cài thư viện

```bash
git clone https://github.com/HoangDuyTan/FE_EverSprout.git
cd FE_EverSprout/eversprout-app
npm install
```

Nếu giải nén file ZIP từ GitHub, hãy mở terminal tại thư mục `eversprout-app` rồi chạy `npm install`; không cần `git clone`.

### Bước 2 – Tạo `.env` (không có sẵn trong ZIP GitHub)

Tạo file **`eversprout-app/.env`** với tối thiểu:

```dotenv
VITE_API_URL=http://127.0.0.1:3001
```

Đây là URL của JSON Server mà `src/api/apiClient.ts` sử dụng. **Code hiện tại không có URL dự phòng**, vì vậy thiếu biến `VITE_API_URL` có thể khiến API được gọi sai địa chỉ.

Nếu chạy chatbot AI, thêm vào **cùng file** `.env`:

```dotenv
VITE_CHAT_API_URL=http://127.0.0.1:8000
GROQ_API_KEY=YOUR_GROQ_API_KEY
GROQ_MODEL=openai/gpt-oss-20b
```

Thay `YOUR_GROQ_API_KEY` bằng key của riêng bạn. `VITE_CHAT_API_URL` có mặc định là `http://127.0.0.1:8000` trong source, nhưng khai báo rõ sẽ dễ cấu hình hơn.

**Vì sao ZIP GitHub không có `.env`?** File này được bỏ qua trong `.gitignore` để tránh đẩy thông tin cấu hình/khóa bí mật lên repository. Mỗi thành viên tự tạo `.env` tại máy mình. Sau khi chỉnh `.env`, khởi động lại Vite để nhận biến mới.

> **Bảo mật:** Không commit hoặc chia sẻ `.env` chứa `GROQ_API_KEY`. Các biến bắt đầu bằng `VITE_` sẽ được đưa vào mã frontend, vì vậy tuyệt đối không đặt khóa bí mật thật vào các biến `VITE_*`. Phần VNPAY của đồ án chỉ phục vụ mô phỏng/sandbox, không phải tích hợp thanh toán production an toàn.

### Cách A – Chạy riêng phần Frontend + Fake API

**Terminal 1** — tại `eversprout-app`:

```bash
npm run server
```

**Terminal 2** — cũng tại `eversprout-app`:

```bash
npm run dev
```

Truy cập:

- Website: <http://localhost:5173>
- Fake API: <http://127.0.0.1:3001/products>
- Cẩm nang API: <http://127.0.0.1:3001/guides>

Cách này **không cần Python hoặc Groq API key**. Các chức năng mua sắm, tài khoản, giỏ hàng, đơn hàng, cẩm nang, liên hệ vẫn hoạt động nếu JSON Server chạy đúng; chatbot AI sẽ không trả lời các câu hỏi cần dịch vụ AI.

### Cách B – Chạy tất cả bằng một lệnh (bao gồm AI)

Dự án có sẵn script:

```bash
npm run start
```

Lệnh này chạy đồng thời **Vite (:5173)**, **JSON Server (:3001)** và **FastAPI (:8000)** bằng `concurrently`. **Cần chuẩn bị môi trường Python AI trước**, nếu không tiến trình AI lỗi và script có thể dừng cả WEB/DB.

Trên Windows PowerShell, tại `eversprout-app`, có thể chuẩn bị AI bằng:

```powershell
py -3.12 -m venv ai/.venv
.\ai\.venv\Scripts\python.exe -m pip install -r ai/requirements.txt
```

Lưu ý: trong phiên bản source này, `ai/requirements.txt` đang được lưu ở định dạng **UTF-16**. Nếu pip báo lỗi đọc file, bạn cần chuyển nó sang **UTF-8** trước khi cài hoặc dùng lệnh cài các gói chính:

```powershell
.\ai\.venv\Scripts\python.exe -m pip install fastapi uvicorn groq python-dotenv sentence-transformers numpy pypdf
```

Model E5 có thể cần tải về trong lần sử dụng đầu tiên. Dữ liệu paper và embeddings mẫu đã nằm trong `ai/data/` của source này. Sau khi thiết lập, chạy:

```bash
npm run start
```

Kiểm tra API AI: <http://127.0.0.1:8000/api/health>.

## 6. Các lệnh thường dùng

Chạy tại `eversprout-app`:

| Lệnh | Công dụng |
| --- | --- |
| `npm run dev` | Chạy React/Vite |
| `npm run server` | Chạy JSON Server từ `db.json` |
| `npm run start` | Chạy WEB + DB + AI (yêu cầu cấu hình AI) |
| `npm run build` | Build bản frontend |
| `npm run preview` | Xem trước bản build |
| `npm run lint` | Kiểm tra mã nguồn bằng Oxlint |
| `npm run ai` | Chỉ chạy FastAPI AI |

## 7. Lưu ý khi demo

- Dự án đáp ứng yêu cầu **giả lập server bằng Fake API**, không viết backend cho các chức năng thương mại điện tử.
- Các API ghi dữ liệu như đăng ký, gửi liên hệ, giỏ hàng và tạo đơn hàng thực sự thay đổi `db.json` trên máy đang chạy JSON Server; việc ghi dữ liệu là phần bổ sung so với mức mô phỏng thông báo thành công.
- **COD** là luồng thuận tiện để demo tạo đơn và lịch sử đơn hàng; **VNPAY** là phần mô phỏng/sandbox.
- Xác thực người dùng/OTP trong đồ án được mô phỏng phía frontend và JSON Server, **không phải hệ thống bảo mật production**.
- Trước khi demo, bảo đảm cổng `3001` trống và `VITE_API_URL` đã được cấu hình.
- Không đẩy `.env`, `node_modules`, `ai/.venv` và các API key lên GitHub.

## 8. Phạm vi đề tài

EverSprout là sản phẩm học tập cho **môn Frontend**. Trọng tâm là sử dụng React, TypeScript, các thao tác API (GET/POST/PATCH/DELETE), giao diện responsive và hoàn thiện luồng người dùng. Hệ thống chatbot AI là chức năng mở rộng, không thay thế JSON Server và không phải yêu cầu bắt buộc để demo chức năng mua sắm.
