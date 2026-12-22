/**
 * Maps Stripe.js StripeError.code (and known decline patterns) to i18n.
 * @param {{ code?: string; message?: string; type?: string; decline_code?: string } | null | undefined} error
 * @param {import("i18next").TFunction} t
 */
export function translateStripeError(error, t) {
        if (!error) return "";

        const code = error.code || error.decline_code;
        if (code) {
                const key = `stripe.errors.${code}`;
                const translated = t(key);
                if (translated !== key) return translated;
        }

        if (error.message) return error.message;

        return t("stripe.unexpected");
}
