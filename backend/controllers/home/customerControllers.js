import bcrypt from "bcrypt";
import { OAuth2Client } from "google-auth-library";
import SellerCustomer from "../../models/chat/sellerCustomerModel.js";
import Customer from "../../models/customerModel.js";
import ApiError from "../../utils/ApiError.js";
import ApiResponse from "../../utils/ApiResponse.js";
import asyncHandler from "../../utils/asyncHandler.js";
import createToken from "../../utils/tokenCreate.js";
import { v4 as uuidv4 } from "uuid";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const customer_register = asyncHandler(async (req, res, next) => {
        const { email, password, name } = req.body;

        if (!email || !password || !name) {
                return next(new ApiError(400, "All fields are required"));
        }

        // Find if customer exist
        const existCustomer = await Customer.findOne({ email });
        if (existCustomer) return next(new ApiError(404, "Email has been used"));

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create customer
        const customer = await Customer.create({ email, password: hashedPassword, name, method: "manual" });

        // Create seller customer
        await SellerCustomer.create({ myId: customer._id });

        const cookieOptions = {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                maxAge: 7 * 24 * 60 * 60 * 1000,
        };
        const token = createToken({
                id: customer._id,
                name: customer.name,
                email: customer.email,
                method: customer.method,
        });
        res.cookie("customerToken", token, cookieOptions);
        res.status(201).json(new ApiResponse(201, "User register successfully", { customer, token }));
});

const customer_login = asyncHandler(async (req, res, next) => {
        const { email, password } = req.body;

        const existedCustomer = await Customer.findOne({ email }).select("+password");
        if (!existedCustomer) return next(new ApiError(404, "Invalid Email"));

        const isPasswordCorrect = await bcrypt.compare(password, existedCustomer.password);
        if (!isPasswordCorrect) return next(new ApiError(404, "Password is incorrect"));

        const customer = await Customer.findById(existedCustomer._id).select("-password");

        const cookieOptions = {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                maxAge: 7 * 24 * 60 * 60 * 1000,
        };
        const token = createToken({
                id: customer._id,
                name: customer.name,
                email: customer.email,
                method: customer.method,
        });
        res.cookie("customerToken", token, cookieOptions);
        res.status(200).json(new ApiResponse(200, "User login successfully", { customer, token }));
});

const customer_logout = asyncHandler(async (req, res, next) => {
        res.clearCookie("customerToken");
        res.status(200).json(new ApiResponse(200, "User logout successfully"));
});

const customer_google_auth = asyncHandler(async (req, res, next) => {
        const { credential, accessToken } = req.body;
        if (!credential && !accessToken) {
                return next(new ApiError(400, "Google credential is required"));
        }

        let payload;
        if (credential) {
                const ticket = await googleClient.verifyIdToken({
                        idToken: credential,
                        audience: process.env.GOOGLE_CLIENT_ID,
                });
                payload = ticket.getPayload();
        } else {
                const googleUserResponse = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
                        headers: {
                                Authorization: `Bearer ${accessToken}`,
                        },
                });
                if (!googleUserResponse.ok) {
                        return next(new ApiError(400, "Invalid Google access token"));
                }
                payload = await googleUserResponse.json();
        }

        if (!payload?.email || !payload?.name) {
                return next(new ApiError(400, "Google token payload is invalid"));
        }

        let customer = await Customer.findOne({ email: payload.email });

        if (!customer) {
                const randomPassword = uuidv4();
                const hashedPassword = await bcrypt.hash(randomPassword, 10);
                customer = await Customer.create({
                        email: payload.email,
                        name: payload.name,
                        password: hashedPassword,
                        method: "google",
                });
                await SellerCustomer.create({ myId: customer._id });
        }

        const cookieOptions = {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                maxAge: 7 * 24 * 60 * 60 * 1000,
        };

        const token = createToken({
                id: customer._id,
                name: customer.name,
                email: customer.email,
                method: customer.method,
        });

        res.cookie("customerToken", token, cookieOptions);
        res.status(200).json(new ApiResponse(200, "Google authentication successful", { customer, token }));
});

export default {
        customer_register,
        customer_login,
        customer_logout,
        customer_google_auth,
};
