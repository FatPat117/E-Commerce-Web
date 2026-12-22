import React, { useEffect, useRef, useState } from "react";
import { IoIosArrowDown } from "react-icons/io";
import { useTranslation } from "react-i18next";

const LANGUAGE_OPTIONS = [
        { code: "en", label: "English" },
        { code: "vi", label: "Tiếng Việt" },
        { code: "hi", label: "Hindi" },
        { code: "mr", label: "Marathi" },
        { code: "kn", label: "Kannada" },
        { code: "te", label: "Telugu" },
        { code: "ta", label: "Tamil" },
        { code: "ur", label: "Urdu" },
];

const LanguageSwitcher = () => {
        const { i18n } = useTranslation();
        const [open, setOpen] = useState(false);
        const rootRef = useRef(null);

        const active =
                LANGUAGE_OPTIONS.find((l) => l.code === i18n.resolvedLanguage) ||
                LANGUAGE_OPTIONS[0];

        useEffect(() => {
                const onDoc = (e) => {
                        if (rootRef.current && !rootRef.current.contains(e.target)) {
                                setOpen(false);
                        }
                };
                document.addEventListener("mousedown", onDoc);
                document.addEventListener("touchstart", onDoc);
                return () => {
                        document.removeEventListener("mousedown", onDoc);
                        document.removeEventListener("touchstart", onDoc);
                };
        }, []);

        return (
                <div
                        ref={rootRef}
                        className="flex text-slate-800 text-sm justify-center items-center gap-2 relative after:absolute after:h-[18px] after:w-[2px] after:bg-[#afafaf] after:-right-[16px] after:top-[1px] before:absolute before:h-[18px] before:w-[2px] before:bg-[#afafaf] before:-left-[20px] before:top-[1px]"
                >
                        <button
                                type="button"
                                className="flex cursor-pointer items-center gap-2 rounded outline-none focus-visible:ring-2 focus-visible:ring-[#059473]"
                                onClick={() => setOpen((v) => !v)}
                                aria-expanded={open}
                                aria-haspopup="listbox"
                        >
                                <img src="/images/language.png" alt="" className="w-[22px] h-[22px] object-contain" />
                                <span className="max-w-[120px] truncate font-medium text-xs md:text-sm" title={active.label}>
                                        {active.label}
                                </span>
                                <span className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`}>
                                        <IoIosArrowDown />
                                </span>
                        </button>
                        {open ? (
                                <ul
                                        role="listbox"
                                        className="absolute left-0 top-full mt-1 rounded-sm text-white p-2 min-w-[160px] flex flex-col gap-1 bg-black z-[100] shadow-lg"
                                >
                                        {LANGUAGE_OPTIONS.map((lang) => (
                                                <li key={lang.code} role="option" aria-selected={i18n.resolvedLanguage === lang.code}>
                                                        <button
                                                                type="button"
                                                                className={`w-full text-left px-2 py-1.5 rounded text-sm hover:bg-white/10 ${
                                                                        i18n.resolvedLanguage === lang.code
                                                                                ? "text-[#7dd3c0] font-semibold"
                                                                                : ""
                                                                }`}
                                                                onClick={() => {
                                                                        void i18n.changeLanguage(lang.code);
                                                                        setOpen(false);
                                                                }}
                                                        >
                                                                {lang.label}
                                                        </button>
                                                </li>
                                        ))}
                                </ul>
                        ) : null}
                </div>
        );
};

export default LanguageSwitcher;
