import moment from "moment";
import mongoose from "mongoose";
import Banner from "../../models/bannerModel.js";
import Category from "../../models/categoryModel.js";
import Product from "../../models/productModel.js";
import Review from "../../models/reviewModel.js";
import ApiError from "../../utils/ApiError.js";
import ApiResponse from "../../utils/ApiResponse.js";
import asyncHandler from "../../utils/asyncHandler.js";
import QueryProducts from "../../utils/queryProducts.js";

const attachReviewCount = async (productDoc) => {
        if (!productDoc) return null;
        const count = await Review.countDocuments({ productId: productDoc._id });
        return { ...productDoc.toObject(), reviewCount: count };
};

const mergeReviewCountsFromIds = async (docs) => {
        if (!docs?.length) return [];
        const ids = docs.map((p) => p._id);
        const agg = await Review.aggregate([
                { $match: { productId: { $in: ids } } },
                { $group: { _id: "$productId", count: { $sum: 1 } } },
        ]);
        const map = Object.fromEntries(agg.map((a) => [a._id.toString(), a.count]));
        return docs.map((p) => ({
                ...p.toObject(),
                reviewCount: map[p._id.toString()] || 0,
        }));
};

const formateProduct = (products) => {
        const productArray = [];
        let i = 0;
        while (i < products.length) {
                let tmp = [];
                let j = i;
                while (j < i + 3) {
                        if (products[j]) tmp.push(products[j]);
                        j++;
                }
                productArray.push(tmp);
                i = j;
        }
        return productArray;
};

const get_categories = asyncHandler(async (req, res, next) => {
        const categories = await Category.find({});

        if (categories) {
                res.status(200).json(new ApiResponse(200, "", categories));
        } else {
                next(new ApiError(404, "No categories found"));
        }
});

const get_products = asyncHandler(async (req, res, next) => {
        const productsRaw = await Product.find({}).limit(12).sort({ createdAt: -1 });
        const allProductsLatest = await Product.find({}).limit(9).sort({ createdAt: -1 });
        const allProductsRating = await Product.find({}).limit(9).sort({ rating: -1 });
        const allProductsDiscount = await Product.find({}).limit(9).sort({ discount: -1 });

        const combined = [...productsRaw, ...allProductsLatest, ...allProductsRating, ...allProductsDiscount];
        const uniqueIds = [...new Map(combined.map((p) => [p._id.toString(), p])).values()].map((p) => p._id);
        const agg = await Review.aggregate([
                { $match: { productId: { $in: uniqueIds } } },
                { $group: { _id: "$productId", count: { $sum: 1 } } },
        ]);
        const countMap = Object.fromEntries(agg.map((a) => [a._id.toString(), a.count]));
        const withCount = (docs) =>
                docs.map((p) => ({
                        ...p.toObject(),
                        reviewCount: countMap[p._id.toString()] || 0,
                }));

        const products = withCount(productsRaw);
        const latestProduct = formateProduct(withCount(allProductsLatest));
        const ratingProduct = formateProduct(withCount(allProductsRating));
        const discountProduct = formateProduct(withCount(allProductsDiscount));

        if (products) {
                res.status(200).json(
                        new ApiResponse(200, "", {
                                products,
                                latestProduct,
                                ratingProduct,
                                discountProduct,
                        })
                );
        } else {
                next(new ApiError(404, "No products found"));
        }
});

const price_range_latest_product = asyncHandler(async (req, res, next) => {
        const priceRange = {
                low: 0,
                high: 0,
        };

        const productsDocs = await Product.find({}).limit(9).sort({ createdAt: -1 });
        const productsMerged = await mergeReviewCountsFromIds(productsDocs);
        const latestProduct = formateProduct(productsMerged);

        const priceProducts = await Product.find({}).sort({ price: 1 });

        if (priceProducts.length > 0) {
                priceRange.low = priceProducts[0].price;
                priceRange.high = priceProducts[priceProducts.length - 1].price;
        }

        if (productsMerged) {
                res.status(200).json(new ApiResponse(200, "", { priceRange, latestProduct }));
        } else {
                next(new ApiError(404, "No products found"));
        }
});

const query_products = asyncHandler(async (req, res, next) => {
        let { pageNumber = 1 } = req.query;
        if (pageNumber < 1) pageNumber = 1;
        const query = { ...req.query, perPage: 6, pageNumber };

        // const { category, rating, sortByPrice, lowPrice, highPrice, pageNumber } = req.query;

        const pros = await Product.find({}).sort({ createdAt: -1 });
        const productsFiltered = new QueryProducts(query, pros)
                .categoryQuery()
                .ratingQuery()
                .priceQuery()
                .sortByPriceQuery()
                .searchQuery()
                .skipQuery()
                .limitQuery()
                .getProducts();

        const totalProducts = new QueryProducts(query, pros)
                .categoryQuery()
                .ratingQuery()
                .priceQuery()
                .sortByPriceQuery()
                .searchQuery()
                .getTotalProducts();

        const products = await mergeReviewCountsFromIds(productsFiltered);

        res.status(200).json(new ApiResponse(200, "", { products, totalProducts, perPage: parseInt(query.perPage) }));
});

const product_details = asyncHandler(async (req, res, next) => {
        const { slug } = req.params;

        const productDoc = await Product.findOne({ slug });
        if (!productDoc) {
                return next(new ApiError(404, "Product not found"));
        }

        const product = await attachReviewCount(productDoc);

        const relatedDocs = await Product.find({
                category: productDoc.category,
                _id: { $ne: productDoc._id },
        }).limit(12);
        const moreDocs = await Product.find({
                sellerId: productDoc.sellerId,
                _id: { $ne: productDoc._id },
        }).limit(3);

        const relatedProduct = await mergeReviewCountsFromIds(relatedDocs);
        const moreProducts = await mergeReviewCountsFromIds(moreDocs);

        res.status(200).json(new ApiResponse(200, "", { product, relatedProduct, moreProducts }));
});

const customer_review = asyncHandler(async (req, res, next) => {
        const { name, review, rating, productId } = req.body;

        // Find existed product
        const existedProduct = await Product.findById(productId);
        if (!existedProduct) {
                next(new ApiError(404, "Product not found"));
        }

        // create review
        const customerReview = await Review.create({
                customerName: name,
                review,
                rating,
                productId,
                date: moment(Date.now()).format("LL"),
        });

        const reviews = await Review.aggregate([
                { $match: { productId: new mongoose.Types.ObjectId(productId) } },
                {
                        $lookup: {
                                from: "products",
                                localField: "productId",
                                foreignField: "_id",
                                as: "product",
                        },
                },
        ]);

        let rate = 0;
        for (let i = 0; i < reviews.length; i++) {
                rate += reviews[i].rating;
        }
        rate = Math.round((rate / reviews.length).toFixed(2));
        const product = await Product.findByIdAndUpdate(
                productId,
                { rating: rate, reviewCount: reviews.length },
                { new: true }
        );

        res.status(200).json(new ApiResponse(200, "Review add successfully ", { product }));
});

const get_review = asyncHandler(async (req, res, next) => {
        const { productId } = req.params;
        const limit = 5;
        let { page } = req.query;
        page = parseInt(page);
        const skipPage = (page - 1) * limit;

        let getRating = await Review.aggregate([
                {
                        $match: {
                                productId: new mongoose.Types.ObjectId(productId),
                                rating: { $ne: null },
                        },
                },
                {
                        $group: {
                                _id: "$rating",
                                count: { $sum: 1 },
                        },
                },
        ]);

        let ratingReview = [
                {
                        rating: 5,
                        sum: 0,
                },
                {
                        rating: 4,
                        sum: 0,
                },

                {
                        rating: 3,
                        sum: 0,
                },

                {
                        rating: 2,
                        sum: 0,
                },

                {
                        rating: 1,
                        sum: 0,
                },

                {
                        rating: 0,
                        sum: 0,
                },
        ];

        for (let i = 0; i < ratingReview.length; i++) {
                for (let j = 0; j < getRating.length; j++) {
                        if (ratingReview[i].rating == getRating[j]._id) {
                                ratingReview[i].sum = getRating[j].count;
                                break;
                        }
                }
        }

        const totalReview = await Review.find({ productId: new mongoose.Types.ObjectId(productId) }).countDocuments();
        const reviews = await Review.find({ productId: new mongoose.Types.ObjectId(productId) })
                .skip(skipPage)
                .limit(limit);

        res.status(200).json(new ApiResponse(200, "", { ratingReview, reviews, totalReview }));
});

const get_banners = asyncHandler(async (req, res, next) => {
        const banners = await Banner.aggregate([
                {
                        $sample: {
                                size: 5,
                        },
                },
        ]);

        res.status(200).json(new ApiResponse(200, "", { banners }));
});
export default {
        get_categories,
        get_products,
        price_range_latest_product,
        query_products,
        product_details,
        customer_review,
        get_review,
        get_banners,
};
