import ApiError from "../utils/ApiError.js";

const globalErrorHandler = (err, req, res, next) => {
        const errorMessage = err?.message || "";
        const lowerMessage = errorMessage.toLowerCase();

        const isMongooseCastObjectIdError = err?.name === "CastError" && err?.kind === "ObjectId";
        const isBsonObjectIdError =
                (err?.name === "BSONError" || err?.name === "BSONTypeError") &&
                (lowerMessage.includes("24 character hex string") ||
                        lowerMessage.includes("12 byte uint8array") ||
                        lowerMessage.includes("objectid"));
        const isObjectIdCastError =
                isMongooseCastObjectIdError ||
                isBsonObjectIdError ||
                lowerMessage.includes("input must be a 24 character hex string");

        const statusCode = isObjectIdCastError ? 400 : err.statusCode || 500;
        const message = isObjectIdCastError ? `Invalid ${err?.path || "id"}` : errorMessage || "Internal Server Error";
        const errors = err.errors || [];
        const stack = err.stack || "";
        const data = err.data || null;
        const success = err.success || false;

        return res.status(statusCode).json({
                success,
                message,
                errors,
                stack,
                data,
        });
};

export const notFound = (req, res, next) => {
        const error = new ApiError(404, "Route not found");
        next(error);
};

export default globalErrorHandler;
