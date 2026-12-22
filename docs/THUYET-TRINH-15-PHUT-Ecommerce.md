# Thuyết trình dự án E-commerce (~15 phút)

Tài liệu gồm: **demo web flow (chi tiết)**, **thông báo & điểm nổi bật**, kịch bản nói, **kiến trúc & mở rộng**, bản đồ API backend, Q&A, và **gợi ý nội dung nói sâu hơn**.

---

## 1. Tổng quan dự án (nói trong 1–2 phút)

**Giới thiệu ngắn (gợi ý lời thoại):**

> Đây là hệ thống thương mại điện tử đa vai trò: **khách hàng** mua sắm trên website; **người bán** quản lý sản phẩm và đơn hàng; **admin** duyệt người bán, banner và thanh toán. Backend dùng **Node.js + Express + MongoDB (Mongoose)**, real-time với **Socket.IO**, thanh toán tích hợp **Stripe**. Phía khách chạy **React (Vite) cổng 3000**; phía quản trị/người bán là **React dashboard cổng 3001**, cùng gọi chung một REST API và cookie/JWT để xác thực.

**Stack chính:**

| Thành phần | Công nghệ                                                                    |
| ---------- | ---------------------------------------------------------------------------- |
| Backend    | Express 5, Mongoose, JWT, cookie-parser, CORS, Socket.IO, Stripe, Cloudinary |
| Cửa hàng   | React 19, Vite, Redux Toolkit, Axios, Tailwind, Socket.IO client             |
| Dashboard  | React 19, Vite, Redux, ApexCharts, Socket.IO client                          |

**Điểm nhấn kỹ thuật:** REST API có prefix `/api`, xử lý lỗi tập trung, middleware JWT; **chat + thông báo đơn hàng real-time** qua Socket.IO trong `backend/server.js` (phòng `customer:...`, `seller:...`).

---

## 2. Demo trên web — flow chi tiết (phần quan trọng nhất khi thuyết trình)

Mục tiêu: nói **một mạch** từ khách → API → seller/admin → socket, để hội đồng thấy **vòng đời đơn** và **map file React ↔ route/controller**. Nên mở trình duyệt **đúng thứ tự** dưới đây; chuẩn bị sẵn **tài khoản khách, seller, admin** trong MongoDB; bật **backend 5000**, **frontend 3000**, **dashboard 3001** trước giờ thuyết trình.

**Dòng chảy toàn phần 2 (nhớ một lần — khi hội đồng hỏi “em demo thế nào” có thể nhắc lại):**  
**Khách** duyệt & đặt trên **3000** → đơn vào **MongoDB** qua REST → **Seller** xử lý trên **3001** → **Socket** đẩy sự kiện hai chiều → (tuỳ giờ) **Admin** trên cùng **3001** → kết bằng câu **REST + socket**.

---

### 2.1. Chuẩn bị trước khi bấm demo

| Việc cần làm             | Ghi chú                                                                                                                                                                        |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Backend + MongoDB        | Server trong `backend/server.js` (HTTP + Socket.IO); DB có **danh mục, sản phẩm, seller có hàng**. Cần review mẫu thì chạy `backend/scripts/seedProductReviews.js`.            |
| Ba vai đã test đăng nhập | **Khách**: `/login` website; **Seller**: `localhost:3001/login`; **Admin**: `localhost:3001/admin/login` — đều hit **`/api/auth/...`** hoặc **`/api/customer/...`** tương ứng. |
| Tab / cửa sổ             | Tối thiểu **hai tab**: khách **3000** + seller **3001** để demo **đơn mới real-time**. Nếu demo đủ ba vai, thêm tab admin **3001**.                                            |
| Ẩn bí mật                | Không chiếu Stripe secret, nội dung `.env`.                                                                                                                                    |

---

### 2.2. Luồng khách hàng (website — `http://localhost:3000`) — **kịch bản nói liền**

**Mở đầu phần 2 (20–30 giây, nói một lần rồi chuyển ngay sang demo tay):**

> Thưa thầy cô, phần tiếp theo em demo **một vòng nghiệp vụ** trên **một backend REST**, có thêm **Socket.IO**, phục vụ **hai app React**: cửa hàng **localhost:3000** và dashboard **3001**, cùng prefix **`/api`**. Em bắt đầu từ **người mua** trên web; sau khi đặt hàng xong em chuyển sang **người bán**; nếu còn lúc thì **admin**; cuối cùng em **khép kín** bằng **real-time** để thấy dữ liệu chạy **không cần F5**.

**Đoạn thoại liền — khách (mở `localhost:3000`, vừa thao tác vừa nói, không cần đọc hết tên file nếu trễ giờ):**

> Em mô phỏng **khách vãng lai** trước: mọi màn hình đều là component trong **`frontend/src`**, gọi axios **`withCredentials`** trong **`frontend/src/api/api.js`**, xuyên thẳng tới **`backend/routes`** và **controller** tương ứng — ví dụ **`/api/home`** đi **`homeRoutes`** → **`homeController`**, thống nhất với **bảng mục 5.1**.  
> Em vào **trang chủ** `/` — **`Home.jsx`**: banner, sản phẩm nổi bật, dữ liệu từ **`GET /api/home`** như **get-categories**, **get-products**. **Tiếp theo** em xem **danh sách shop** `/shops` — **`Shops.jsx`**, hoặc **lọc theo danh mục** qua **`CategoryShop.jsx`** — route nằm trong **`App.jsx`**; phía sau vẫn là **`query-products`**, **`get-products`**, **`get-categories`** trong **`homeController`**, truy vấn có thể qua **`queryProducts.js`**. **Tìm kiếm** em mở **`/products/search`** — **`SearchProduct.jsx`**, vẫn **`query-products`** theo từ khóa.  
> **Sang bước mua**, em chọn một sản phẩm vào **`/product/details/:slug`** — **`Details.jsx`**: backend **`product-details`**, **`get-review`**, đánh giá thì **`customer-review`**. Em thêm vào **giỏ** rồi vào **`/cart`** — **`Cart.jsx`**: cả khối **`/api/cart`** trong **`cartRoutes`** → **`cartController`**, Redux **`cartReducer`** giữ giỏ trên client. **Khi đã đăng nhập**, em có thể xem **`/dashboard/my-wishlist`** — **`Wishlist.jsx`**, các API wishlist vẫn gom nhóm cart như **mục 5.2**.  
> **Trước khi thanh toán** em **đăng ký hoặc đăng nhập** tại **`/register`**, **`/login`** — **`Register`**, **`Login`**: **`customer-register`**, **`customer-login`**, có thể **Google**; cookie/JWT qua **`authMiddleware`** cho các route sau.  
> **Luồng xương sống**: **`/shipping`** — **`Shipping.jsx`** nhập địa chỉ; **`/payment`** — **`Payment.jsx`** chọn **Stripe** hoặc **COD**, logic trong **`orderRoutes`** → **`orderControllers`** — **intent**, **confirm**, **COD** tùy luồng; xong em tới **`/order/confirm`** — **`ConfirmOrders.jsx`** — route này **ngoài** **`PageLayout`** trong **`App.jsx`**. Khi backend chạy **`place-order`**, đơn vào **MongoDB** — đây là **điểm nối** sang seller và **đoạn socket mục 2.5**.  
> **Sau khi mua**, khách vào **`/dashboard`** — **`Dashboard.jsx`** (**`ProtectedUser`**): tổng quan **`Index`**, đơn **`Orders`**, chi tiết **`OrderDetails`**, chat **`Chat`**, thông báo **`Notifications`** — state trong **`orderReducer`**, **`notificationReducer`**, socket đơn qua **`orderSocket.js`**.  
> **Tóm lại một nhịp**: em vừa đi **home → chi tiết → cart → customer → order** trên **một Express**, khớp **mục 5.1** — **dừng một giây** rồi nói tiếp mục 2.3.

*(Nếu thiếu thời gian: có thể rút phần wishlist và dashboard khách, nhưng giữ **shipping → payment → confirm → place-order**.)*

---

### 2.3. Luồng người bán (dashboard — `http://localhost:3001`) — **nối ngay sau câu “đơn vào MongoDB”**

**Câu nối (5 giây):**

> Vừa rồi đơn đã ghi xuống DB — **cùng lúc đó** em chuyển sang tab **dashboard 3001** để **người bán** xử lý, vẫn **một backend**, app nằm trong **`dashboard/`**, route seller trong **`sellerRoutes.jsx`**, khung chung **`MainLayout`** có socket và toast.

**Đoạn thoại liền — seller (đăng nhập xong trỏ menu theo thứ tự sau):**

> Seller đăng nhập **`/login`** — **`Login.jsx`**: **`seller-login`** qua **`authRoutes`** → **`authControllers`**, session **`authReducer`**, có **`get-user`** để đồng bộ. **Việc đầu tiên thường là đơn**: **`/seller/dashboard/orders`** — **`Orders.jsx`**, chi tiết **`order/details/:orderId`** — **`OrderDetails`**; API **`/api/order/seller`** — **đổi trạng thái** chỗ này server sẽ **`emit`** **`order_status_updated`** cho khách. **Song song** seller quản lý hàng ở **`/seller/dashboard/products`**, **add-product**, **edit-product** — **`/api/product`**. **Chat khách** **`chat-customer`** — **`SellerToCustomer`**, REST **`chatRoutes`**, tin real-time trong **`server.js`**. **Chat hỗ trợ** **`chat-support`** — **`SellerToAdmin`**. Nếu kịp: **rút tiền / Connect** ở **`/seller/dashboard/payments`** — **`paymentRoutes`**.  
> **Câu chốt seller**: toàn bộ vẫn **một API**, chỉ khác **route và quyền** so với khách.

---

### 2.4. Luồng admin (dashboard `3001`) — **cùng app, khác route — nói gọn 45–60 giây**

**Câu nối:**

> Nếu còn thời gian, em nhấn mạnh **admin không dùng chung màn seller**: đăng nhập **`/admin/login`** — **`AdminLogin`**, route trong **`adminRoutes.jsx`**.

**Đoạn thoại liền:**

> **Tổng quan & banner** **`admin/dashboard`** — **`AdminDashboard`**, **`/api/dashboard`**. **Danh mục** **`admin/dashboard/category`** — **`/api/category`**. **Người bán** **sellers**, **sellers-request**, **seller/details** — **`/api/seller`**. **Đơn toàn hệ thống** **`admin/dashboard/orders`** — **`/api/order/admin`**. **Chat seller** **`chat-seller`** — **`ChatSeller`**, vẫn **`chatRoutes`**. **Duyệt rút tiền** **`payment-request`** — nhánh admin **`paymentRoutes`**. **Một backend**, **ba lớp vai** — khách, seller, admin — tách bằng **route và `req.role`**.

---

### 2.5. Đoạn real-time 60–90 giây — **khép kín ba tầng (nên luyện trước một lần)**

**Câu nối:**

> Để **không chỉ nói suông**, em mở **hai tab**: khách **3000** và seller **3001** — có thể thêm tab admin.

**Đoạn thoại liền (nói chậm, khớp thao tác tay):**

> Sau **`place-order`**, trong **`orderControllers`** server **`emit`** **`seller_new_order`** vào room **`seller:` + sellerId** — `io.to('seller:' + sellerId)`. **Dashboard** đã có socket trong **`MainLayout`** (**`utils.js`**): **toast** và **`orderNotificationReducer`** báo đơn mới. **Tiếp** seller **đổi trạng thái** trên **`/seller/dashboard/orders`**, backend **`emit`** **`order_status_updated`** vào **`customer:<customerId>`**. **Phía khách**, **`orderSocket.js`** nhận ở **`Dashboard`**, **`Orders`**, **`OrderDetails`**, cập nhật **toast**, **`notificationReducer`**, trang **`/dashboard/notifications`**.  
> **Một câu kết**: **REST** cho **tạo và đọc** dữ liệu, **socket** cho **đẩy sự kiện** — **không F5**; em khuyên **chạy thử trọn 60 giây** trước ngày thuyết để khớp giờ và mạng ổn định.

---

## 3. Thông báo trong dự án & các điểm nổi bật khác (để “khoe” trong slide hoặc Q&A)

### 3.1. Hệ thống thông báo (customer)

| Thành phần                                  | File cụ thể                                                                     | Việc làm                                                                |
| ------------------------------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Kết nối Socket.IO (cùng host API)           | `frontend/src/utils/orderSocket.js`                                             | Client `io(API_URL, { withCredentials: true })`                         |
| Lắng nghe cập nhật đơn + tin nhắn           | `frontend/src/pages/Dashboard.jsx`                                              | `order_status_updated`, `seller_message` → `pushNotification` + `toast` |
| Lắng nghe ở danh sách / chi tiết đơn        | `frontend/src/components/dashboard/Orders.jsx`, `OrderDetails.jsx`, `Index.jsx` | Đồng bộ UI khi seller đổi trạng thái                                    |
| Redux lưu danh sách thông báo, đếm chưa đọc | `frontend/src/store/reducers/notificationReducer.js`                            | `pushNotification`, `markNotificationRead`, `unreadCount`               |
| UI trung tâm thông báo                      | `frontend/src/components/dashboard/Notifications.jsx`                           | Danh sách, “Mark all as read”, link điều hướng                          |
| Badge số chưa đọc trên header               | `frontend/src/components/Header.jsx`                                            | `useSelector` → `unreadCount`                                           |

### 3.2. Thông báo phía seller / admin (dashboard)

| Sự kiện socket (server → client) | File nhận / xử lý                                                                                                                    |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `seller_new_order` — đơn mới     | `backend/controllers/order/orderControllers.js` (emit) → `dashboard/src/layout/MainLayout.jsx` (toast + `registerOrderNotification`) |
| `customer_message` — khách nhắn  | `MainLayout.jsx` → `registerCustomerNotification` + toast                                                                            |
| Tin admin gửi seller             | `received_admin_message` trong `MainLayout.jsx` (seller)                                                                             |
| Redux đơn / toast                | `dashboard/src/store/Reducers/orderNotificationReducer.js`                                                                           |

### 3.3. Phía server — phòng socket & emit

| File                                            | Nội dung liên quan thông báo / chat                                                                             |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `backend/server.js`                             | `socket.join('customer:…')`, `socket.join('seller:…')`; relay `send_customer_message`, `send_seller_message`, … |
| `backend/controllers/order/orderControllers.js` | `seller_new_order`, `order_status_updated` (sau khi seller/admin cập nhật trạng thái)                           |

### 3.4. Điểm nổi bật tổng hợp dự án (bullet cho slide “Features”)

- **Đa vai trò:** khách / seller / admin, JWT + cookie, phân route dashboard theo role.
- **Marketplace:** nhiều seller, đơn tách theo seller (`AuthOrder` trong luồng đặt hàng — xem `orderControllers.js`).
- **Giỏ + wishlist:** REST đầy đủ trong `cartController.js`.
- **Sản phẩm & danh mục:** CRUD dashboard, truy vấn linh hoạt `queryProducts.js` + endpoint home.
- **Đánh giá sản phẩm:** `customer-review`, `get-review`; có script seed `backend/scripts/seedProductReviews.js`.
- **Thanh toán:** Stripe (intent trên đơn) + COD; Stripe Connect & rút tiền seller (`paymentControllers.js`).
- **Chat real-time:** khách ↔ seller, admin ↔ seller (`chatControllers.js` + socket trong `server.js`).
- **Thông báo real-time:** đơn mới cho seller, đổi trạng thái cho khách, tin nhắn (toast + Redux + trang Notifications).
- **Upload ảnh:** Cloudinary (trong các controller liên quan profile/sản phẩm).
- **Đăng nhập Google (khách):** `customer-google-auth` + thư viện phía client trong `frontend/package.json`.
- **CORS & môi trường:** dev `localhost:3000`, `3001`; production qua biến môi trường trong `server.js`.

---

## 4. Kịch bản 15 phút (timeline + lời thoại gợi ý) — đã chỉnh lại trọng tâm demo

| Phút  | Nội dung     | Việc làm / lời thoại gợi ý                                                                           |
| ----- | ------------ | ---------------------------------------------------------------------------------------------------- |
| 0–2   | Mở đầu       | Giới thiệu bài toán B2C đa seller + admin.                                                           |
| 2–4   | Kiến trúc    | Sơ đồ 3000 / 3001 → 5000 → MongoDB; nhắc Stripe + Socket.                                            |
| 4–10  | **Demo web** | Làm **mục 2.2** (luồng khách: duyệt → giỏ → login → shipping → payment → confirm); ghi chú trong 2.2 cho phép rút gọn; nếu còn thời gian làm **mục 2.5** (đơn mới + đổi trạng thái). |
| 10–12 | Thông báo    | Chỉ slide hoặc 1 phút nói nhanh **mục 3** (emit nào, file nào).                                      |
| 12–14 | Backend sâu  | Một ví dụ Route → Controller → Model (**mục 6**).                                                    |
| 14–15 | Kết & Q&A    | **mục 7**; có thể nhắt thêm **mục 8** nếu hội đồng hỏi sâu.                                          |

**Mẹo:** Chuẩn bị sẵn tab: `localhost:3000`, `localhost:3001`, và log terminal backend để thấy `Client connected` nếu cần.

---

## 5. Bản đồ API backend — prefix và file liên quan

Mọi route được gắn trong `backend/server.js` (ví dụ `app.use("/api/home", homeRoutes)`).

### 5.1. Bảng tóm tắt: prefix → file route → controller chính

| Prefix API       | File route                                    | Controller (xử lý logic)                                |
| ---------------- | --------------------------------------------- | ------------------------------------------------------- |
| `/api/auth`      | `backend/routes/authRoutes.js`                | `backend/controllers/authControllers.js`                |
| `/api/customer`  | `backend/routes/home/customerRoutes.js`       | `backend/controllers/home/customerControllers.js`       |
| `/api/home`      | `backend/routes/home/homeRoutes.js`           | `backend/controllers/home/homeController.js`            |
| `/api/cart`      | `backend/routes/home/cartRoutes.js`           | `backend/controllers/home/cartController.js`            |
| `/api/order`     | `backend/routes/order/orderRoutes.js`         | `backend/controllers/order/orderControllers.js`         |
| `/api/chat`      | `backend/routes/chatRoutes.js`                | `backend/controllers/chat/chatControllers.js`           |
| `/api/payment`   | `backend/routes/paymentRoutes.js`             | `backend/controllers/payment/paymentControllers.js`     |
| `/api/category`  | `backend/routes/dashboard/categoryRoutes.js`  | `backend/controllers/dashboard/categoryControllers.js`  |
| `/api/product`   | `backend/routes/dashboard/productRoutes.js`   | `backend/controllers/dashboard/productControllers.js`   |
| `/api/seller`    | `backend/routes/dashboard/sellerRoutes.js`    | `backend/controllers/dashboard/sellerController.js`     |
| `/api/dashboard` | `backend/routes/dashboard/dashboardRoutes.js` | `backend/controllers/dashboard/dashboardControllers.js` |
| `/api` (test)    | `backend/routes/testRoutes.js`                | (theo file test)                                        |

### 5.2. Endpoint tiêu biểu (để demo hoặc giải thích)

**Auth & khách (`authRoutes.js`, `customerRoutes.js`):**

- `POST /api/auth/admin-login`, `POST /api/auth/seller-login`, `POST /api/auth/seller-register`, …
- `GET /api/auth/get-user` (+ middleware) — `authMiddleware` trong `backend/middlewares/authMiddleware.js`
- `POST /api/customer/customer-register`, `customer-login`, `customer-google-auth`, `customer-logout`

**Cửa hàng (`homeRoutes.js`):**

- `GET /api/home/get-categories`, `get-products`, `query-products`, `product-details/:slug`, `banners`
- `POST /api/home/customer-review`, `GET /api/home/get-review/:productId`

**Giỏ & wishlist (`cartRoutes.js`):**

- `POST /api/cart/add-to-cart`, `GET .../get-cart-products/:userId`, `PATCH` quantity, `DELETE` cart item
- Wishlist: `add-to-wishlist`, `get-wishlist-products`, `remove-wishlist-product`

**Đơn hàng (`orderRoutes.js`):**

- `POST /api/order/place-order`, `GET /api/order/get-order/:customerId/:status`, `get-order-details/:orderId`
- Stripe: `POST /api/order/create-payment-intent`, `confirm-payment/:orderId`, `confirm-cod-payment/:orderId`
- Admin: `GET /api/order/admin/orders`, `PATCH /api/order/admin/order-status/:orderId`
- Seller: `GET /api/order/seller/orders/:sellerId`, `PATCH /api/order/seller/order-status/:orderId`

**Chat (`chatRoutes.js`):** customer ↔ seller, admin ↔ seller (một số route có `authMiddleware`).

**Payment Stripe Connect (`paymentRoutes.js`):** tài khoản seller, rút tiền, duyệt request (admin).

**Dashboard seller/admin (`productRoutes.js`, `categoryRoutes.js`, `sellerRoutes.js`, `dashboardRoutes.js`):** CRUD sản phẩm/danh mục, duyệt seller, banner, thống kê.

### 5.3. Model (Mongoose) — tham chiếu nhanh

Thư mục: `backend/models/` — ví dụ: `customerModel.js`, `sellerModel.js`, `productModel.js`, `cartModel.js`, `wishlistModel.js`, `customerOrder.js`, `reviewModel.js`, `categoryModel.js`, chat trong `backend/models/chat/`, v.v. Controller **import** model tương ứng để đọc/ghi DB.

### 5.4. Tiện ích & middleware (luôn nhắc khi nói về “chất lượng API”)

| File                                          | Vai trò                                                                                |
| --------------------------------------------- | -------------------------------------------------------------------------------------- |
| `backend/middlewares/authMiddleware.js`       | Đọc JWT từ cookie `accessToken` hoặc header `Authorization`, gán `req.role`, `req._id` |
| `backend/middlewares/error.js`                | `globalErrorHandler`, `notFound` — chuẩn hóa JSON lỗi                                  |
| `backend/utils/asyncHandler.js`               | Bọc async handler, chuyển lỗi vào `next()`                                             |
| `backend/utils/ApiError.js`, `ApiResponse.js` | Lớp lỗi / phản hồi thống nhất                                                          |
| `backend/utils/tokenCreate.js`                | Tạo JWT (được gọi từ controller auth/customer)                                         |
| `backend/utils/db.js`                         | Kết nối MongoDB                                                                        |
| `backend/utils/queryProducts.js`              | Truy vấn/lọc sản phẩm (dùng trong `homeController`)                                    |

---

## 6. Cách xây dựng một API mới (quy trình + tên file) — phần “deep dive” 2–3 phút

**Quy trình chuẩn trong project:**

1. **Định nghĩa schema** (nếu cần): thêm/sửa file trong `backend/models/`.
2. **Viết logic**: tạo hoặc mở rộng hàm trong `backend/controllers/...` — dùng `asyncHandler` nếu muốn đồng bộ với style hiện có; ném `ApiError` khi vi phạm nghiệp vụ.
3. **Khai báo route**: trong file `backend/routes/...` dùng `express.Router()`, `router.get/post/patch/delete`, gắn `authMiddleware` nếu cần đăng nhập.
4. **Đăng ký vào app**: trong `backend/server.js` thêm `app.use("/api/...", yourRoutes)`.
5. **CORS / cookie**: frontend gọi `axios` với `withCredentials: true` (`frontend/src/api/api.js`) để gửi cookie session nếu backend set cookie.

**Ví dụ minh họa (đã có sẵn trong code):**  
`GET /api/home/product-details/:slug` được khai báo tại `backend/routes/home/homeRoutes.js` → hàm `product_details` trong `backend/controllers/home/homeController.js` → có thể dùng `productModel.js` và `queryProducts` tùy logic.

---

## 7. Câu hỏi thường gặp & gợi ý trả lời (tập trung backend API)

**Hỏi: API được tổ chức theo kiểu gì?**  
**Đáp:** Kiểu **REST**, nhóm theo **tài nguyên** (home, cart, order, auth, …). Mỗi nhóm một file route trong `backend/routes/` (hoặc thư con `home/`, `dashboard/`, `order/`), logic tách sang `backend/controllers/`.

**Hỏi: Xác thực người dùng hoạt động thế nào?**  
**Đáp:** JWT được verify trong `backend/middlewares/authMiddleware.js` — token lấy từ **cookie** `accessToken` hoặc header **Bearer**. Sau khi verify, `req.role` và `req._id` dùng trong controller để phân quyền hoặc lọc dữ liệu.

**Hỏi: Lỗi API trả về thống nhất ra sao?**  
**Đáp:** Middleware `backend/middlewares/error.js` bắt lỗi và trả JSON gồm `success`, `message`, … Route không tồn tại đi qua `notFound` → `ApiError` 404.

**Hỏi: Tại sao có cả `/api/order/create-payment-intent` và `/api/payment/...`?**  
**Đáp:** `orderRoutes.js` xử lý **vòng đời đơn** (đặt hàng, xác nhận thanh toán đơn, COD). `paymentRoutes.js` tập trung **Stripe Connect** cho seller (tài khoản, rút tiền, admin duyệt) — tách bạch nghiệp vụ.

**Hỏi: Real-time chat dùng gì, code ở đâu?**  
**Đáp:** **Socket.IO** — server tạo `Server` trong `backend/server.js`, lưu `app.set("io", io)`; logic kết nối/tin nhắn REST nằm trong `backend/controllers/chat/chatControllers.js` và route `backend/routes/chatRoutes.js`.

**Hỏi: Thông báo đơn hàng real-time hoạt động thế nào?**  
**Đáp:** Khi đặt hàng, `orderControllers.js` emit `seller_new_order` vào room `seller:<id>`. Khi cập nhật trạng thái, emit `order_status_updated` cho khách. Frontend khách dùng `orderSocket.js` + `Dashboard.jsx` / reducers; seller dùng socket trong `dashboard/src/layout/MainLayout.jsx`.

**Hỏi: Làm sao thêm một endpoint GET mới cho sản phẩm trên trang chủ?**  
**Đáp:** (1) Thêm handler trong `backend/controllers/home/homeController.js`. (2) Thêm dòng `router.get(...)` trong `backend/routes/home/homeRoutes.js`. (3) Không cần sửa `server.js` nếu đã mount `/api/home`. (4) Gọi từ frontend qua `api.get('/home/...')` trong `frontend/src/api` hoặc reducer tương ứng.

**Hỏi: Dashboard và frontend có khác base URL không?**  
**Đáp:** Cùng kiểu: cả hai dùng axios với `baseURL` + `/api`; chỉ khác **origin** (3000 vs 3001) — backend cho phép trong mảng CORS trong `server.js` (localhost hoặc biến môi trường production).

---

## 8. Nội dung mở rộng để nói thêm (làm tài liệu dài & sâu hơn)

Các mục dưới đây không bắt buộc hết trong 15 phút; dùng khi **cần nối dài**, **trả lời hội đồng**, hoặc **chuyển thành báo cáo**.

### 8.1. Luồng nghiệp vụ đặt hàng (nói khái niệm, không cần mở code)

**Gợi ý lời thoại:** _“Sau khi khách xác nhận thanh toán hoặc COD, backend gom sản phẩm theo từng seller, tạo bản ghi đơn tổng cho khách và các bản ghi con cho từng seller để mỗi bên xử lý giao hàng và thanh toán riêng — đây là đặc thù marketplace.”_

- Bước **giỏ hàng** chỉ là tài nguyên tạm; sau `place-order` có thể **xóa** các document giỏ tương ứng (logic trong `orderControllers.js`).
- **Stripe:** tạo Payment Intent gắn với đơn, xác nhận khi thanh toán thành công; **COD** có endpoint xác nhận riêng để đánh dấu trạng thái phù hợp.
- **Trạng thái đơn** được seller hoặc admin cập nhật qua PATCH; đồng thời server **đẩy sự kiện socket** để UI khách không cần F5.

### 8.2. Phân quyền & bảo mật (điểm hay bị hỏi)

| Chủ đề                | Nói gì (gợi ý)                                                                                | File tham chiếu                                               |
| --------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| JWT                   | Token ký bằng `SECRET`, payload chứa `role` và `_id`                                          | `tokenCreate.js`, `authMiddleware.js`                         |
| Cookie + CORS         | `withCredentials` trên client; server kiểm tra origin                                         | `frontend/src/api/api.js`, `server.js`                        |
| Phân quyền theo route | Một số API chỉ seller/admin mới hợp lệ — kiểm tra `req.role` trong controller hoặc nhóm route | Các controller dashboard, `orderRoutes` (prefix admin/seller) |
| Upload                | Ảnh qua Cloudinary giảm tải server, URL lưu DB                                                | Các controller product / profile                              |

**Hạn chế thẳng thắn (nếu hỏi):** bảo mật production cần rà soát thêm rate limit, helmet, audit log, rotate secret; đây là định hướng mở rộng chứ không nhất thiết đã làm hết trong phiên bản demo.

### 8.3. State management phía client (Redux)

**Frontend (khách):** store gom reducer trong `frontend/src/store/` — ví dụ `authReducer.js`, `cartReducer.js`, `orderReducer.js`, `chatReducer.js`, `notificationReducer.js`, khai báo trong `rootReducer.js`. Điều này giúp **giỏ hàng, đơn, chat, thông báo** tách bạch, dễ bảo trì khi thêm tính năng.

**Dashboard:** `dashboard/src/store/` — `authReducer`, `orderReducer`, `chatReducer`, `orderNotificationReducer`, `paymentReducer`, v.v., và `rootReducers.js`. **Seller** và **admin** dùng chung shell (ví dụ `MainLayout.jsx`) nhưng route con khác nhau qua cấu hình `router/`.

**Câu nói gọn khi trình:** _“Hai app React nhưng cùng pattern: REST lấy dữ liệu, Redux giữ state, Socket bổ sung realtime.”_

### 8.4. Thanh toán: Stripe so với COD (slide hoặc đoạn nói 1 phút)

- **Stripe (thẻ):** luồng chuẩn industry — intent ở server, client confirm; giảm rủi ro lộ khóa bí mật vì secret chỉ ở backend.
- **COD:** phù hợp thị trường vẫn trả tiền khi nhận hàng; hệ thống vẫn cần **trạng thái thanh toán** và **trạng thái giao** rõ ràng trong DB.
- **Stripe Connect:** tách **tiền vào seller** và **rút tiền** — phần `paymentRoutes.js` / `paymentControllers.js`; admin có thể **duyệt yêu cầu** để kiểm soát rủi ro.

### 8.5. Chat: REST và Socket bổ sung cho nhau

- **REST** (`chatRoutes.js`, `chatControllers.js`): lưu lịch sử, lấy danh sách hội thoại, đồng bộ khi mở app.
- **Socket** (`server.js`): tin nhắn **tức thời** giữa hai socket đang online; nếu một bên offline, có thể vẫn đọc được sau nhờ DB khi vào lại (tùy logic lưu tin đã triển khai).

### 8.6. Thách thức khi làm dự án & cách em xử lý (cá nhân hóa khi trình bày)

- **Đồng bộ nhiều client:** cùng một sự kiện đơn hàng phải cập nhật seller và khách — giải pháp là **room Socket theo `customerId` / `sellerId`** và payload thống nhất.
- **Một codebase, hai UI:** tránh duplicate business logic bằng cách **ưu tiên chuẩn hóa API**; frontend chỉ khác presentation và route.
- **Lỗi ObjectId MongoDB:** `error.js` chuẩn hóa message khi ID không hợp lệ — tránh stack trace thô cho người dùng cuối.

### 8.7. Hướng mở rộng sau này (kết thúc “có chiều sâu”)

- Viết **test** (Jest / Supertest) cho các route quan trọng: auth, place-order, cập nhật trạng thái.
- **Queue** cho email/SMS thông báo đơn (Bull, RabbitMQ) khi scale.
- **Redis** adapter cho Socket.IO nếu chạy nhiều instance server.
- **Observability:** log có cấu trúc, theo dõi lỗi (Sentry), metric API.
- **SEO và SSR** cho trang sản phẩm nếu chuyển một phần sang Next.js.

---

_File phục vụ buổi thuyết trình ~15 phút; ưu tiên luyện **mục 2** và **mục 2.5** trước gương. Phần **mục 8** dùng để bổ sung độ dài và độ sâu khi cần. Đường dẫn gốc project: `Ecommerce/` (backend, frontend, dashboard)._
