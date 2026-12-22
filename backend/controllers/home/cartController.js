import mongoose from "mongoose";
import Cart from "../../models/cartModel.js";
import Customer from "../../models/customerModel.js";
import Product from "../../models/productModel.js";
import Seller from "../../models/sellerModel.js";
import Wishlist from "../../models/wishlistModel.js";
import ApiError from "../../utils/ApiError.js";
import ApiResponse from "../../utils/ApiResponse.js";
import asyncHandler from "../../utils/asyncHandler.js";

const ensureObjectId = (value, fieldName) => {
        if (!mongoose.isValidObjectId(value)) {
                throw new ApiError(400, `Invalid ${fieldName}`);
        }
};

const add_to_cart = asyncHandler(async (req, res, next) => {
        const { userId, productId, quantity } = req.body;
        ensureObjectId(userId, "userId");
        ensureObjectId(productId, "productId");
        const requestedQuantity = Math.max(1, Number.parseInt(quantity, 10) || 1);

        const existedProduct = await Product.findById(productId);

        if (!existedProduct) {
                return next(new ApiError(404, "Product not found"));
        }

        const user = await Customer.findById(userId);

        if (!user) {
                return next(new ApiError(404, "User not found"));
        }

        const existedCart = await Cart.findOne({ userId, productId });

        const reserved = await Product.findOneAndUpdate(
                { _id: productId, stock: { $gte: requestedQuantity } },
                { $inc: { stock: -requestedQuantity } },
                { new: true }
        );

        if (!reserved) {
                return next(new ApiError(400, "Quantity exceeds available stock"));
        }

        try {
                if (existedCart) {
                        const prevQty = existedCart.quantity;
                        existedCart.quantity = prevQty + requestedQuantity;
                        const updatedCart = await existedCart.save();
                        return res.status(200).json(
                                new ApiResponse(200, "Cart updated", {
                                        cartProduct: updatedCart,
                                        addedQuantity: requestedQuantity,
                                        isNew: false,
                                        remainingStock: reserved.stock,
                                })
                        );
                }

                const cartProduct = await Cart.create({
                        userId,
                        productId,
                        quantity: requestedQuantity,
                });
                res.status(201).json(
                        new ApiResponse(201, "Product added to cart", {
                                cartProduct,
                                addedQuantity: requestedQuantity,
                                isNew: true,
                                remainingStock: reserved.stock,
                        })
                );
        } catch (err) {
                await Product.findByIdAndUpdate(productId, { $inc: { stock: requestedQuantity } });
                throw err;
        }
});

const get_cart_products = asyncHandler(async (req, res, next) => {
        const { userId } = req.params;
        ensureObjectId(userId, "userId");
        const co = 5;

        // Get cart products
        const cartProduct = await Cart.aggregate([
                { $match: { userId: new mongoose.Types.ObjectId(userId) } },
                {
                        $lookup: {
                                from: "products",
                                localField: "productId",
                                foreignField: "_id",
                                as: "products",
                        },
                },
        ]);

        // Calculate cart products
        let buyProductItem = 0;
        let calculatePrice = 0;
        let cartProductsTotal = 0;

        // Out of stock products
        const outOfStockProducts = cartProduct.filter(
                (item) => item.products?.length > 0 && item.products[0].stock < item.quantity
        );
        for (let i = 0; i < outOfStockProducts.length; i++) {
                cartProductsTotal += outOfStockProducts[i].quantity;
        }

        // Stock products
        const stockProducts = cartProduct.filter(
                (item) => item.products?.length > 0 && item.products[0].stock >= item.quantity
        );
        for (let i = 0; i < stockProducts.length; i++) {
                const { quantity } = stockProducts[i];
                buyProductItem += quantity;
                cartProductsTotal += quantity;

                const { price, discount } = stockProducts[i].products[0];
                if (discount > 0) {
                        calculatePrice += quantity * (price - Math.floor((price * discount) / 100));
                } else {
                        calculatePrice += quantity * price;
                }
        }

        // Calculate products from each seller
        let products = [];
        let uniqueSeller = [...new Set(stockProducts.map((product) => product.products[0].sellerId.toString()))];

        for (let i = 0; i < uniqueSeller.length; i++) {
                let price = 0;
                for (let j = 0; j < stockProducts.length; j++) {
                        const tempProduct = stockProducts[j].products[0];

                        if (uniqueSeller[i] === tempProduct.sellerId.toString()) {
                                let pri = 0;
                                if (tempProduct.discount > 0) {
                                        pri =
                                                tempProduct.price -
                                                Math.floor((tempProduct.price * tempProduct.discount) / 100);
                                } else {
                                        pri = tempProduct.price;
                                }
                                pri -= Math.floor((pri * co) / 100);
                                price += pri * stockProducts[j].quantity;

                                products[i] = {
                                        sellerId: uniqueSeller[i],
                                        price: price,
                                        shopName: tempProduct.shopName,
                                        products: products[i]?.products
                                                ? [
                                                          ...products[i].products,
                                                          {
                                                                  _id: stockProducts[j]._id,
                                                                  quantity: stockProducts[j].quantity,
                                                                  productInfo: tempProduct,
                                                          },
                                                  ]
                                                : [
                                                          {
                                                                  _id: stockProducts[j]._id,
                                                                  quantity: stockProducts[j].quantity,
                                                                  productInfo: tempProduct,
                                                          },
                                                  ],
                                };
                        }
                }
        }

        // Tên shop theo Seller (nguồn đúng); nếu nhiều seller cùng tên hiển thị thì thêm hậu tố #id
        const sellerObjectIds = uniqueSeller.map((id) => new mongoose.Types.ObjectId(id));
        const sellers = await Seller.find({ _id: { $in: sellerObjectIds } })
                .select("name shopInfo")
                .lean();
        const sellerById = new Map(sellers.map((s) => [s._id.toString(), s]));

        const resolveBaseShopName = (sellerIdStr, fallbackShopName) => {
                const s = sellerById.get(sellerIdStr);
                if (s) {
                        const sn = s.shopInfo?.shopName;
                        if (sn != null && String(sn).trim() !== "") {
                                return String(sn).trim();
                        }
                        if (s.name) return String(s.name).trim();
                }
                if (fallbackShopName != null && String(fallbackShopName).trim() !== "") {
                        return String(fallbackShopName).trim();
                }
                return "Shop";
        };

        const baseNames = uniqueSeller.map((sid, i) => resolveBaseShopName(sid, products[i]?.shopName));
        const baseNameCounts = baseNames.reduce((acc, b) => {
                acc[b] = (acc[b] || 0) + 1;
                return acc;
        }, {});

        for (let i = 0; i < products.length; i++) {
                const sid = uniqueSeller[i];
                const base = baseNames[i];
                products[i].shopName =
                        baseNameCounts[base] > 1 ? `${base} (#${sid.slice(-6)})` : base;
        }

        res.status(200).json(
                new ApiResponse(200, "", {
                        cartProducts: products,
                        price: calculatePrice,
                        cartProductsTotal,
                        shippingFee: 100 * products.length,
                        outOfStockProducts,
                        buyProductItem,
                })
        );
});

const delete_cart_product = asyncHandler(async (req, res, next) => {
        const { id } = req.params;

        const cart = await Cart.findById(id);
        if (!cart) {
                return next(new ApiError(404, "Cart product not found"));
        }

        await Product.findByIdAndUpdate(cart.productId, { $inc: { stock: cart.quantity } });
        await Cart.findByIdAndDelete(id);
        res.status(200).json(new ApiResponse(200, "Cart product deleted"));
});

const patch_cart_quantity = async (cartId, newQuantity, res, message) => {
        const q = Math.max(1, Number.parseInt(newQuantity, 10) || 1);
        const cart = await Cart.findById(cartId);
        if (!cart) {
                throw new ApiError(404, "Cart product not found");
        }
        const oldQty = cart.quantity;
        const delta = q - oldQty;
        if (delta === 0) {
                return res.status(200).json(new ApiResponse(200, message, cart));
        }

        if (delta > 0) {
                const reserved = await Product.findOneAndUpdate(
                        { _id: cart.productId, stock: { $gte: delta } },
                        { $inc: { stock: -delta } },
                        { new: true }
                );
                if (!reserved) {
                        throw new ApiError(400, "Quantity exceeds available stock");
                }
        } else {
                await Product.findByIdAndUpdate(cart.productId, { $inc: { stock: -delta } });
        }

        try {
                cart.quantity = q;
                await cart.save();
        } catch (err) {
                await Product.findByIdAndUpdate(cart.productId, { $inc: { stock: -delta } });
                throw err;
        }

        res.status(200).json(new ApiResponse(200, message, cart));
};

const quantity_increment = asyncHandler(async (req, res, next) => {
        const { cartId } = req.params;
        const { quantity } = req.body;
        try {
                await patch_cart_quantity(cartId, quantity, res, "Cart Product increased");
        } catch (e) {
                if (e instanceof ApiError) return next(e);
                throw e;
        }
});

const quantity_decrement = asyncHandler(async (req, res, next) => {
        const { cartId } = req.params;
        const { quantity } = req.body;
        try {
                await patch_cart_quantity(cartId, quantity, res, "Cart Product decreased");
        } catch (e) {
                if (e instanceof ApiError) return next(e);
                throw e;
        }
});

const add_to_wishlist = asyncHandler(async (req, res, next) => {
        const { userId, productId, name, price, image, discount, rating, slug } = req.body;
        ensureObjectId(userId, "userId");
        ensureObjectId(productId, "productId");
        const existedWishlist = await Wishlist.findOne({ userId, productId });
        if (existedWishlist) {
                return next(new ApiError(400, "Product already in wishlist"));
        }
        const wishlist = await Wishlist.create({ userId, productId, name, price, image, discount, rating, slug });
        res.status(201).json(new ApiResponse(201, "Product added to wishlist", wishlist));
});

const get_wishlist_products = asyncHandler(async (req, res, next) => {
        const { userId } = req.params;
        ensureObjectId(userId, "userId");

        const wishlistProducts = await Wishlist.aggregate([
                { $match: { userId: new mongoose.Types.ObjectId(userId) } },
                {
                        $lookup: {
                                from: "products",
                                localField: "productId",
                                foreignField: "_id",
                                as: "product",
                                pipeline: [
                                        {
                                                $project: {
                                                        _id: 1,
                                                        name: 1,
                                                        price: 1,
                                                        image: 1,
                                                        slug: 1,
                                                        discount: 1,
                                                        rating: 1,
                                                },
                                        },
                                ],
                        },
                },
                {
                        $unwind: {
                                path: "$product",
                                preserveNullAndEmptyArrays: true, // nếu có wishlist mà sản phẩm đã bị xóa thì vẫn giữ lại
                        },
                },
        ]);

        res.status(200).json(
                new ApiResponse(200, "", {
                        wishlistProductsTotal: wishlistProducts.length,
                        wishlistProducts,
                })
        );
});

const remove_wishlist_product = asyncHandler(async (req, res, next) => {
        const { wishlistId } = req.params;
        const wishlistProduct = await Wishlist.findByIdAndDelete(wishlistId);
        res.status(200).json(new ApiResponse(200, "Wishlist product removed", { wishlistProduct }));
});

export default {
        add_to_cart,
        get_cart_products,
        delete_cart_product,
        quantity_increment,
        quantity_decrement,
        add_to_wishlist,
        get_wishlist_products,
        remove_wishlist_product,
};
