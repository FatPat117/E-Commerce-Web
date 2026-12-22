/**
 * Maps backend English messages to i18n keys so toasts match UI language.
 * Unknown messages are returned as-is (trimmed).
 */

export function normalizeApiMessage(message) {
        if (message == null || message === "") return "";
        const raw = Array.isArray(message) ? message.filter(Boolean).join(" ") : String(message);
        return raw.trim().replace(/\s+/g, " ");
}

/** Backend message (normalized) -> i18n key under namespace (e.g. api.cart.productAdded) */
const MESSAGE_TO_KEY = {
        "Product added to cart": "api.cart.productAdded",
        "Cart updated": "api.cart.updated",
        "Quantity exceeds available stock": "api.cart.quantityExceedsStock",
        "Product not found": "api.errors.productNotFound",
        "User not found": "api.errors.userNotFound",
        "Cart product deleted": "api.cart.productDeleted",
        "Cart Product increased": "api.cart.quantityIncreased",
        "Cart Product decreased": "api.cart.quantityDecreased",
        "Product already in wishlist": "api.wishlist.alreadyInWishlist",
        "Product added to wishlist": "api.wishlist.added",
        "Wishlist product removed": "api.wishlist.removed",
        "All fields are required": "api.errors.allFieldsRequired",
        "Email has been used": "api.customer.emailInUse",
        "Email is already used": "api.customer.emailInUse",
        "User register successfully": "api.customer.registerSuccess",
        "Invalid Email": "api.customer.invalidEmail",
        "Password is incorrect": "api.errors.passwordIncorrect",
        "User login successfully": "api.customer.loginSuccess",
        "User logout successfully": "api.customer.logoutSuccess",
        "Google credential is required": "api.customer.googleCredentialRequired",
        "Invalid Google access token": "api.customer.googleTokenInvalid",
        "Google token payload is invalid": "api.customer.googlePayloadInvalid",
        "Google authentication successful": "api.customer.googleAuthSuccess",
        "Review add successfully": "api.review.added",
        "No categories found": "api.home.noCategories",
        "No products found": "api.home.noProducts",
        "Order not found": "api.order.notFound",
        "Invalid products data": "api.order.invalidProducts",
        "Order placed successfully": "api.order.placedSuccess",
        "Customer not found": "api.errors.customerNotFound",
        "No orders found": "api.order.noOrders",
        "Order not updated": "api.order.notUpdated",
        "Order status updated successfully": "api.order.statusUpdated",
        "Payment intent not created": "api.payment.intentNotCreated",
        "Payment intent created successfully": "api.payment.intentCreated",
        "Payment confirmed successfully": "api.payment.confirmed",
        "Cash on delivery confirmed": "api.payment.codConfirmed",
        "Please login to access this page": "api.auth.loginRequired",
        "Route not found": "api.errors.routeNotFound",
        "Order not found. Please place order again.": "api.payment.orderNotFoundRetry",
        "Failed to confirm COD order": "api.payment.codConfirmFailed",
        "Google login failed": "api.auth.googleLoginFailed",
        "Google register failed": "api.auth.googleRegisterFailed",
};

/**
 * @param {unknown} message
 * @param {import("i18next").TFunction} t
 * @returns {string} Translated string, or normalized original if unmapped
 */
export function translateApiMessage(message, t) {
        const norm = normalizeApiMessage(message);
        if (!norm) return "";

        const key = MESSAGE_TO_KEY[norm];
        if (key) return t(key);

        const invalidField = /^Invalid (\w+)$/i.exec(norm);
        if (invalidField) {
                return t("api.validation.invalidField", { field: invalidField[1] });
        }

        return norm;
}

/**
 * Maps known order / payment status slugs for socket + UI.
 * @param {unknown} status
 * @param {import("i18next").TFunction} t
 */
export function translateOrderStatus(status, t) {
        if (status == null || status === "") return "";
        const slug = String(status).trim().toLowerCase().replace(/\s+/g, "_");
        const key = `api.orderStatus.${slug}`;
        const out = t(key);
        if (out === key) return String(status);
        return out;
}
