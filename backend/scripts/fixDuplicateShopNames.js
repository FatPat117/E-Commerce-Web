/**
 * Gán tên shop phân biệt khi nhiều seller khác nhau dùng cùng shopName (trên Product / Seller.shopInfo).
 * Chạy một lần: node scripts/fixDuplicateShopNames.js
 * Idempotent: bỏ qua nếu shopName đã kết thúc bằng (#xxxxxx) đúng với sellerId.
 */
import dotenv from "dotenv";
import mongoose from "mongoose";
import Product from "../models/productModel.js";
import Seller from "../models/sellerModel.js";

dotenv.config();

async function connectDB() {
        const url = process.env.MODE === "pro" ? process.env.DB_PRO_URL : process.env.DB_LOCAL_URL;
        if (!url) {
                throw new Error("Thiếu DB_LOCAL_URL hoặc DB_PRO_URL trong .env (và MODE nếu dùng production).");
        }
        await mongoose.connect(url);
        console.log("Đã kết nối MongoDB.");
}

function disambigLabel(base, sellerIdStr) {
        return `${base} (#${sellerIdStr.slice(-6)})`;
}

function alreadyTagged(shopName, sellerIdStr) {
        const m = String(shopName).match(/\(#([a-f0-9]{6})\)\s*$/i);
        return m && m[1].toLowerCase() === sellerIdStr.slice(-6).toLowerCase();
}

async function main() {
        await connectDB();

        const dupes = await Product.aggregate([
                { $match: { shopName: { $type: "string", $ne: "" } } },
                {
                        $addFields: {
                                norm: { $toLower: { $trim: { input: "$shopName" } } },
                        },
                },
                { $match: { norm: { $ne: "" } } },
                {
                        $group: {
                                _id: "$norm",
                                sellerIds: { $addToSet: "$sellerId" },
                                display: { $first: "$shopName" },
                        },
                },
                { $match: { $expr: { $gt: [{ $size: "$sellerIds" }, 1] } } },
        ]);

        let productsUpdated = 0;
        let sellersUpdated = 0;

        for (const row of dupes) {
                const baseDisplay = String(row.display || row._id).trim();

                for (const sid of row.sellerIds) {
                        const idStr = sid.toString();
                        const newName = disambigLabel(baseDisplay, idStr);

                        const prods = await Product.find({
                                sellerId: sid,
                                $expr: { $eq: [{ $toLower: { $trim: { input: "$shopName" } } }, row._id] },
                        });

                        for (const p of prods) {
                                if (alreadyTagged(p.shopName, idStr)) continue;
                                p.shopName = newName;
                                await p.save();
                                productsUpdated += 1;
                        }

                        const seller = await Seller.findById(sid);
                        if (seller?.shopInfo?.shopName != null) {
                                const sn = String(seller.shopInfo.shopName).trim().toLowerCase();
                                if (sn === row._id && !alreadyTagged(seller.shopInfo.shopName, idStr)) {
                                        seller.shopInfo = { ...seller.shopInfo, shopName: newName };
                                        await seller.save();
                                        sellersUpdated += 1;
                                }
                        }
                }
        }

        console.log(
                `Xong: cập nhật ${productsUpdated} sản phẩm, ${sellersUpdated} seller (shopInfo) — nhóm trùng tên: ${dupes.length}.`
        );
        await mongoose.disconnect();
}

main().catch((e) => {
        console.error(e);
        process.exit(1);
});
