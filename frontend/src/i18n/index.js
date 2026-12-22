import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "../locales/en.json";
import hi from "../locales/hi.json";
import kn from "../locales/kn.json";
import mr from "../locales/mr.json";
import ta from "../locales/ta.json";
import te from "../locales/te.json";
import ur from "../locales/ur.json";
import vi from "../locales/vi.json";

export const SUPPORTED_LANGS = ["en", "vi", "hi", "mr", "kn", "te", "ta", "ur"];

const STORAGE_KEY = "i18nextLng";

function storedLanguage() {
        try {
                const raw = localStorage.getItem(STORAGE_KEY);
                if (raw && SUPPORTED_LANGS.includes(raw)) {
                        return raw;
                }
        } catch {
                /* ignore */
        }
        return "en";
}

i18n.use(initReactI18next).init({
        resources: {
                en: { translation: en },
                vi: { translation: vi },
                hi: { translation: hi },
                mr: { translation: mr },
                kn: { translation: kn },
                te: { translation: te },
                ta: { translation: ta },
                ur: { translation: ur },
        },
        lng: storedLanguage(),
        fallbackLng: "en",
        supportedLngs: SUPPORTED_LANGS,
        interpolation: {
                escapeValue: false,
        },
});

i18n.on("languageChanged", (lng) => {
        try {
                localStorage.setItem(STORAGE_KEY, lng);
        } catch {
                /* ignore */
        }
});

export default i18n;
