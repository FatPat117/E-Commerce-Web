import dotenv from "dotenv";
import moment from "moment";
import mongoose from "mongoose";
import Product from "../models/productModel.js";
import Review from "../models/reviewModel.js";

dotenv.config();

const TARGET_PER_PRODUCT = 4;

const SAMPLE_REVIEWS = [
        {
                customerName: "Minh Anh",
                rating: 5,
                review: "Sản phẩm đúng mô tả, giao nhanh. Rất hài lòng!",
        },
        {
                customerName: "Thu Hà",
                rating: 4,
                review: "Chất lượng tốt, size hơi rộng một chút nhưng vẫn ổn.",
        },
        {
                customerName: "Quốc Huy",
                rating: 5,
                review: "Shop đóng gói cẩn thận, sẽ mua lại.",
        },
        {
                customerName: "Lan Chi",
                rating: 3,
                review: "Tạm được, màu hơi khác ảnh một tí.",
        },
        {
                customerName: "Đức Thắng",
                rating: 5,
                review: "Excellent quality, recommend!",
        },
        {
                customerName: "Mai Linh",
                rating: 4,
                review: "Giá hợp lý so với chất lượng nhận được.",
        },
];

async function connectDB() {
        const url = process.env.MODE === "pro" ? process.env.DB_PRO_URL : process.env.DB_LOCAL_URL;
        if (!url) {
                throw new Error("Thiếu DB_LOCAL_URL hoặc DB_PRO_URL trong .env (và MODE nếu dùng production).");
        }
        await mongoose.connect(url);
        console.log("Đã kết nối MongoDB.");
}

function averageRating(reviews) {
        if (!reviews.length) return 0;
        const sum = reviews.reduce((s, r) => s + r.rating, 0);
        return Math.round((sum / reviews.length).toFixed(2));
}

async function seed() {
        await connectDB();

        const products = await Product.find({});
        if (!products.length) {
                console.log("Không có product nào trong DB.");
                await mongoose.disconnect();
                return;
        }

        let created = 0;
        for (const product of products) {
                const existing = await Review.countDocuments({ productId: product._id });
                const need = Math.max(0, TARGET_PER_PRODUCT - existing);
                if (need === 0) continue;

                const dateStr = moment().format("LL");
                for (let i = 0; i < need; i++) {
                        const sample = SAMPLE_REVIEWS[(existing + i) % SAMPLE_REVIEWS.length];
                        await Review.create({
                                productId: product._id,
                                customerName: sample.customerName,
                                rating: sample.rating,
                                review: sample.review,
                                date: dateStr,
                        });
                        created++;
                }

                const allForProduct = await Review.find({ productId: product._id });
                const rating = averageRating(allForProduct);
                await Product.findByIdAndUpdate(product._id, {
                        rating,
                        reviewCount: allForProduct.length,
                });
        }

        console.log(`Hoàn tất: đã thêm ${created} review cho ${products.length} sản phẩm (mỗi SP tối đa ${TARGET_PER_PRODUCT} review, không thêm nếu đã đủ).`);
        await mongoose.disconnect();
}

seed().catch((err) => {
        console.error(err);
        process.exit(1);
});
