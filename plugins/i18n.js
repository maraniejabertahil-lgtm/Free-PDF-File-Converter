/* Standalone Plugin: Multi-Language Dictionary (i18n) */
window.I18nPlugin = {
  dict: {
    en: {
      dir: "ltr",
      label: "English",
      nav_tools: "All Tools",
      nav_privacy: "Privacy",
      nav_about: "About",
      hero_title: "Free PDF & File Converter",
      hero_sub: "Convert, Merge, Edit & Compress — 100% Free, Fast & Private. No sign-up, no watermarks, no daily limits.",
      badge_private: "100% Private — Files stay on your device",
      badge_fast: "Instant — No server wait",
      badge_free: "Forever Free — Zero limits",
      tab_all: "All",
      tab_organize: "Organize",
      tab_convert: "Convert",
      tab_edit: "Edit",
      tier_instant: "Instant",
      tier_maint: "Maintenance",
      select_files: "Select Files",
      drop_hint: "or drag and drop files here",
      clear: "Clear",
      maint_msg: "This tool is temporarily under maintenance for upgrades. Please try again soon.",
      footer_note: "All instant tools process files locally inside your browser.",
      footer_terms: "Terms",
      footer_contact: "Contact"
    },
    ar: {
      dir: "rtl",
      label: "العربية",
      nav_tools: "جميع الأدوات",
      nav_privacy: "الخصوصية",
      nav_about: "من نحن",
      hero_title: "محول PDF والملفات المجاني",
      hero_sub: "تحويل ودمج وتعديل وضغط — مجاني 100% وسريع وآمن. بدون تسجيل، بدون علامة مائية، وبدون حدود يومية.",
      badge_private: "خصوصية تامة — ملفاتك تبقى على جهازك",
      badge_fast: "فوري — بدون انتظار الخادم",
      badge_free: "مجاني دائماً — بدون قيود",
      tab_all: "الكل",
      tab_organize: "تنظيم",
      tab_convert: "تحويل",
      tab_edit: "تعديل",
      tier_instant: "فوري",
      tier_maint: "صيانة",
      select_files: "اختر الملفات",
      drop_hint: "أو اسحب الملفات وأفلتها هنا",
      clear: "مسح",
      maint_msg: "هذه الأداة قيد الصيانة والتحديث حالياً. يرجى المحاولة لاحقاً.",
      footer_note: "تتم معالجة جميع الأدوات الفورية محلياً داخل متصفحك.",
      footer_terms: "الشروط",
      footer_contact: "اتصل بنا"
    },
    es: {
      dir: "ltr",
      label: "Español",
      nav_tools: "Herramientas",
      nav_privacy: "Privacidad",
      nav_about: "Acerca de",
      hero_title: "Conversor Gratuito de PDF y Archivos",
      hero_sub: "Convierte, une, edita y comprime — 100% gratis, rápido y privado. Sin registro, sin marcas de agua, sin límites.",
      badge_private: "100% Privado — Tus archivos no salen de tu dispositivo",
      badge_fast: "Instantáneo — Sin espera del servidor",
      badge_free: "Siempre gratis — Sin límites",
      tab_all: "Todas",
      tab_organize: "Organizar",
      tab_convert: "Convertir",
      tab_edit: "Editar",
      tier_instant: "Instantáneo",
      tier_maint: "Mantenimiento",
      select_files: "Seleccionar archivos",
      drop_hint: "o arrastra y suelta los archivos aquí",
      clear: "Limpiar",
      maint_msg: "Esta herramienta está en mantenimiento temporal. Vuelve a intentarlo pronto.",
      footer_note: "Todas las herramientas instantáneas procesan tus archivos localmente en tu navegador.",
      footer_terms: "Términos",
      footer_contact: "Contacto"
    }
  },

  currentLang(config) {
    const saved = localStorage.getItem("fpf_lang");
    const fallback = (config && config.default_lang) || "en";
    if (saved && this.dict[saved]) return saved;
    const browser = (navigator.language || "").slice(0, 2).toLowerCase();
    if (this.dict[browser]) return browser;
    return this.dict[fallback] ? fallback : "en";
  },

  t(key, lang) {
    const pack = this.dict[lang] || this.dict.en;
    return pack[key] || this.dict.en[key] || key;
  },

  apply(config, forcedLang) {
    const lang = forcedLang && this.dict[forcedLang] ? forcedLang : this.currentLang(config);
    const pack = this.dict[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = pack.dir || "ltr";
    localStorage.setItem("fpf_lang", lang);
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = this.t(el.getAttribute("data-i18n"), lang);
    });
    const sel = document.getElementById("lang-select");
    if (sel) sel.value = lang;
    return lang;
  }
};
