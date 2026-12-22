import { v2 as cloudinary } from "cloudinary";
import formidable from "formidable";
import Product from "../../models/productModel.js";
import ApiError from "../../utils/ApiError.js";
import ApiResponse from "../../utils/ApiResponse.js";
import asyncHandler from "../../utils/asyncHandler.js";
const add_product = asyncHandler(async (req, res) => {
        const sellerId = req._id;

        const form = formidable({ multiples: true });

        const { fields, files } = await new Promise((resolve, reject) => {
                form.parse(req, (err, fields, files) => {
                        if (err) reject(err);
                        else resolve({ fields, files });
                });
        });

        const name = fields.name[0].trim();
        const brand = fields.brand[0].trim();
        const category = fields.category[0].trim();
        const stock = parseInt(fields.stock[0]);
        const price = parseInt(fields.price[0]);
        const discount = parseInt(fields.discount[0]);
        const description = fields.description[0].trim();
        const shopName = fields.shopName[0].trim();
        const images = files.images;
        const slug = name.split(" ").join("-").toLowerCase();

        cloudinary.config({
                cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
                api_key: process.env.CLOUDINARY_API_KEY,
                api_secret: process.env.CLOUDINARY_API_SECRET,
                secure: true,
        });

        // Upload tất cả ảnh cùng lúc
        const uploadResults = await Promise.all(
                images.map((img) => cloudinary.uploader.upload(img.filepath, { folder: "products" }))
        );

        const allImagesUrl = uploadResults.map((res) => res.secure_url);

        if (allImagesUrl.length === 0) throw new ApiError(400, "No images uploaded");

        const products = await Product.create({
                sellerId,
                name,
                brand,
                category,
                stock,
                price,
                discount,
                description,
                shopName,
                images: allImagesUrl,
                slug,
        });

        res.status(201).json(new ApiResponse(201, "Product created successfully", products));
});
const get_products = asyncHandler(async (req, res) => {
        const id = req._id;
        const { perPage, page, searchValue } = req.query;
        let products;
        let totalProduct;

        // search and pagination
        if (searchValue?.trim() != "" && page != "" && perPage != "") {
                const skipPage = parseInt(perPage) * parseInt(page - 1);
                products = await Product.find({
                        $text: { $search: searchValue },
                        sellerId: id,
                })
                        .skip(skipPage)
                        .limit(parseInt(perPage))
                        .sort({ createdAt: -1 });
                totalProduct = await Product.countDocuments({
                        $text: { $search: searchValue },
                        sellerId: id,
                });
                // pagination
        } else if (searchValue.trim() == "" && page && perPage) {
                const skipPage = parseInt(perPage) * parseInt(page - 1);
                products = await Product.find({ sellerId: id })
                        .skip(skipPage)
                        .limit(parseInt(perPage))
                        .sort({ createdAt: -1 });
                totalProduct = await Product.countDocuments({ sellerId: id });
                // All
        } else {
                products = await Product.find({ sellerId: id }).sort({ createdAt: -1 });
                totalProduct = await Product.countDocuments({ sellerId: id });
        }

        if (!products) throw new ApiError(404, "No products found");
        res.status(200).json(new ApiResponse(200, "", { products, totalProduct }));
});

const get_discount_products = asyncHandler(async (req, res, next) => {
        const id = req?._id;

        let { perPage, page, searchValue } = req.query;
        (perPage = parseInt(perPage)), (page = parseInt(page));
        const skipPage = (page - 1) * perPage;
        let products;
        let totalProduct;
        // search and pagination
        if (searchValue?.trim() != "" && page != "" && perPage != "") {
                products = await Product.find({
                        $text: { $search: searchValue },
                        sellerId: id,
                        discount: { $gt: 0 },
                })
                        .skip(skipPage)
                        .limit(parseInt(perPage));
                totalProduct = await Product.countDocuments({
                        $text: { $search: searchValue },
                        sellerId: id,
                        discount: { $gt: 0 },
                });
                // pagination
        } else if (searchValue.trim() == "" && page && perPage) {
                const skipPage = parseInt(perPage) * parseInt(page - 1);
                products = await Product.find({ sellerId: id, discount: { $gt: 0 } })
                        .skip(skipPage)
                        .limit(parseInt(perPage));
                totalProduct = await Product.countDocuments({ sellerId: id, discount: { $gt: 0 } });
                // All
        } else {
                products = await Product.find({ sellerId: id, discount: { $gt: 0 } });
                totalProduct = await Product.countDocuments({ sellerId: id, discount: { $gt: 0 } });
        }

        if (!products) throw new ApiError(404, "No products found");

        res.status(200).json(new ApiResponse(200, "", { products, totalProduct }));
});

const get_product = asyncHandler(async (req, res, next) => {
        const { productId } = req.params;

        // check product id
        const product = await Product.findById(productId);
        if (!product) throw new ApiError(404, "Product not found");

        res.status(200).json(new ApiResponse(200, "", { product }));
});

const update_product = asyncHandler(async (req, res, next) => {
        const { productId } = req.params;
        const { name, brand, stock, price, discount, description, category } = req.body;

        const slug = name.trim().split(" ").join("-");
        // check product id
        const existingProduct = await Product.findById(productId);
        if (!existingProduct) throw new ApiError(404, "Product not found");

        const product = await Product.findByIdAndUpdate(
                productId,
                {
                        name,
                        brand,
                        stock,
                        price,
                        discount,
                        description,
                        category,
                        slug,
                },
                { new: true }
        );

        res.status(200).json(new ApiResponse(200, "Product Update Successfully", { product }));
});

const product_image_update = asyncHandler(async (req, res, next) => {
        const { productId } = req.params;

        // check product id
        const existingProduct = await Product.findById(productId);
        if (!existingProduct) throw new ApiError(404, "Product not found");

        const form = formidable({ multiples: true });

        const { fields, files } = await new Promise((resolve, reject) => {
                form.parse(req, (err, fields, files) => {
                        if (err) reject(err);
                        else resolve({ fields, files });
                });
        });

        const oldImage = fields.oldImage[0];
        const newImage = files.newImage[0];

        if (!oldImage || !newImage) throw new ApiError(400, "Old image and new image are required");

        cloudinary.config({
                cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
                api_key: process.env.CLOUDINARY_API_KEY,
                api_secret: process.env.CLOUDINARY_API_SECRET,
                secure: true,
        });

        const result = await cloudinary.uploader.upload(newImage.filepath, { folder: "products" });

        if (!result) throw new ApiError(400, "Failed to upload image");

        let { images } = existingProduct;
        images[images.indexOf(oldImage)] = result.secure_url;

        const product = await Product.findByIdAndUpdate(productId, { images }, { new: true });

        res.status(200).json(new ApiResponse(200, "Product image updated successfully", { product }));
});

const delete_product = asyncHandler(async (req, res) => {
        const sellerId = req._id;
        const { productId } = req.params;

        const product = await Product.findById(productId);
        if (!product) throw new ApiError(404, "Product not found");
        if (String(product.sellerId) !== String(sellerId)) {
                throw new ApiError(403, "You can only delete your own products");
        }

        await Product.findByIdAndDelete(productId);
        res.status(200).json(new ApiResponse(200, "Product deleted successfully", { productId }));
});

export default {
        add_product,
        get_products,
        get_discount_products,
        get_product,
        update_product,
        product_image_update,
        delete_product,
};
