/* ==================================================
   CORO — MOTOR DE TRADUCCIÓN (i18n)

   Idioma base del sitio: español.

   1) Textos fijos (HTML y avisos escritos en el código):
      se traducen sin conexión con los diccionarios de js/lang/*.js
      (clave = texto en español).
   2) Contenido de otras personas (publicaciones, comentarios,
      reportajes del administrador): se traduce con un servicio de
      traducción automática (MyMemory) y se guarda en caché.
      Hay que marcarlo con CORO.i18n.ugc(elemento, texto, idioma).
   3) Cualquier texto en español que falte en el diccionario
      también se manda al traductor automático.

   Cada idioma se carga bajo demanda desde js/lang/<código>.js
================================================== */

(function (global) {
    "use strict";

    /* ---------- IDIOMAS ---------- */

    const LANGS = [
        { code: "es", native: "Español",  locale: "es-MX", short: "ES" },
        { code: "en", native: "English",  locale: "en-US", short: "EN" },
        { code: "pt", native: "Português", locale: "pt-BR", short: "PT" },
        { code: "fr", native: "Français", locale: "fr-FR", short: "FR" },
        { code: "de", native: "Deutsch",  locale: "de-DE", short: "DE" },
        { code: "it", native: "Italiano", locale: "it-IT", short: "IT" },
        { code: "ja", native: "日本語",    locale: "ja-JP", short: "JA" },
        { code: "ko", native: "한국어",    locale: "ko-KR", short: "KO" },
        { code: "zh", native: "中文",      locale: "zh-CN", short: "ZH", mt: "zh-CN" },
        { code: "ar", native: "العربية",  locale: "ar-SA", short: "AR", rtl: true },
        { code: "hi", native: "हिन्दी",   locale: "hi-IN", short: "HI" },
        { code: "ru", native: "Русский",  locale: "ru-RU", short: "RU" },
        { code: "tr", native: "Türkçe",   locale: "tr-TR", short: "TR" },
        { code: "nl", native: "Nederlands", locale: "nl-NL", short: "NL" },
        { code: "sv", native: "Svenska",  locale: "sv-SE", short: "SV" },
        { code: "sw", native: "Kiswahili", locale: "sw-KE", short: "SW" },
        { code: "vi", native: "Tiếng Việt", locale: "vi-VN", short: "VI" },
        { code: "id", native: "Bahasa Indonesia", locale: "id-ID", short: "ID" },
        { code: "pl", native: "Polski",    locale: "pl-PL", short: "PL" },
        { code: "el", native: "Ελληνικά",  locale: "el-GR", short: "EL" },
        { code: "uk", native: "Українська", locale: "uk-UA", short: "UK" },
        { code: "he", native: "עברית",     locale: "he-IL", short: "HE", rtl: true },
        { code: "fa", native: "فارسی",     locale: "fa-IR", short: "FA", rtl: true },
        { code: "ur", native: "اردو",      locale: "ur-PK", short: "UR", rtl: true },
        { code: "th", native: "ไทย",       locale: "th-TH", short: "TH" },
        { code: "bn", native: "বাংলা",     locale: "bn-BD", short: "BN" },
        { code: "ca", native: "Català",   locale: "ca-ES", short: "CA" },
        { code: "ro", native: "Română",   locale: "ro-RO", short: "RO" },
        { code: "cs", native: "Čeština",  locale: "cs-CZ", short: "CS" },
        { code: "fil", native: "Filipino", locale: "fil-PH", short: "FIL", mt: "tl" },
        { code: "ms", native: "Bahasa Melayu", locale: "ms-MY", short: "MS" },
        { code: "af", native: "Afrikaans", locale: "af-ZA", short: "AF" },
        { code: "sq", native: "Shqip", locale: "sq-AL", short: "SQ" },
        { code: "hy", native: "Հայերեն", locale: "hy-AM", short: "HY" },
        { code: "az", native: "Azərbaycanca", locale: "az-AZ", short: "AZ" },
        { code: "eu", native: "Euskara", locale: "eu-ES", short: "EU" },
        { code: "be", native: "Беларуская", locale: "be-BY", short: "BE" },
        { code: "bs", native: "Bosanski", locale: "bs-BA", short: "BS" },
        { code: "bg", native: "Български", locale: "bg-BG", short: "BG" },
        { code: "hr", native: "Hrvatski", locale: "hr-HR", short: "HR" },
        { code: "da", native: "Dansk", locale: "da-DK", short: "DA" },
        { code: "et", native: "Eesti", locale: "et-EE", short: "ET" },
        { code: "fi", native: "Suomi", locale: "fi-FI", short: "FI" },
        { code: "gl", native: "Galego", locale: "gl-ES", short: "GL" },
        { code: "ka", native: "ქართული", locale: "ka-GE", short: "KA" },
        { code: "gu", native: "ગુજરાતી", locale: "gu-IN", short: "GU" },
        { code: "is", native: "Íslenska", locale: "is-IS", short: "IS" },
        { code: "ga", native: "Gaeilge", locale: "ga-IE", short: "GA" },
        { code: "kk", native: "Қазақша", locale: "kk-KZ", short: "KK" },
        { code: "lv", native: "Latviešu", locale: "lv-LV", short: "LV" },
        { code: "lt", native: "Lietuvių", locale: "lt-LT", short: "LT" },
        { code: "mk", native: "Македонски", locale: "mk-MK", short: "MK" },
        { code: "ml", native: "മലയാളം", locale: "ml-IN", short: "ML" },
        { code: "mr", native: "मराठी", locale: "mr-IN", short: "MR" },
        { code: "mt", native: "Malti", locale: "mt-MT", short: "MT" },
        { code: "mn", native: "Монгол", locale: "mn-MN", short: "MN" },
        { code: "ne", native: "नेपाली", locale: "ne-NP", short: "NE" },
        { code: "no", native: "Norsk", locale: "nb-NO", short: "NO", mt: "nb" },
        { code: "pa", native: "ਪੰਜਾਬੀ", locale: "pa-IN", short: "PA" },
        { code: "sr", native: "Српски", locale: "sr-RS", short: "SR" },
        { code: "si", native: "සිංහල", locale: "si-LK", short: "SI" },
        { code: "sk", native: "Slovenčina", locale: "sk-SK", short: "SK" },
        { code: "sl", native: "Slovenščina", locale: "sl-SI", short: "SL" },
        { code: "ta", native: "தமிழ்", locale: "ta-IN", short: "TA" },
        { code: "te", native: "తెలుగు", locale: "te-IN", short: "TE" },
        { code: "uz", native: "Oʻzbekcha", locale: "uz-UZ", short: "UZ" },
        { code: "cy", native: "Cymraeg", locale: "cy-GB", short: "CY" },
        { code: "zu", native: "isiZulu", locale: "zu-ZA", short: "ZU" },
        { code: "xh", native: "isiXhosa", locale: "xh-ZA", short: "XH" },
        { code: "yo", native: "Yorùbá", locale: "yo-NG", short: "YO" },
        { code: "ig", native: "Igbo", locale: "ig-NG", short: "IG" },
        { code: "ha", native: "Hausa", locale: "ha-NG", short: "HA" },
        { code: "am", native: "አማርኛ", locale: "am-ET", short: "AM" },
        { code: "so", native: "Soomaali", locale: "so-SO", short: "SO" },
        { code: "my", native: "မြန်မာ", locale: "my-MM", short: "MY" },
        { code: "km", native: "ខ្មែរ", locale: "km-KH", short: "KM" },
        { code: "lo", native: "ລາວ", locale: "lo-LA", short: "LO" },
        { code: "ps", native: "پښتو", locale: "ps-AF", short: "PS", rtl: true },
        { code: "ku", native: "Kurdî", locale: "ku-TR", short: "KU" },
        { code: "eo", native: "Esperanto", locale: "eo", short: "EO" },
        { code: "gd", native: "Gàidhlig", locale: "gd-GB", short: "GD" },
        { code: "br", native: "Brezhoneg", locale: "br-FR", short: "BR" },
        { code: "lb", native: "Lëtzebuergesch", locale: "lb-LU", short: "LB" },
        { code: "fy", native: "Frysk", locale: "fy-NL", short: "FY" },
        { code: "oc", native: "Occitan", locale: "oc-FR", short: "OC" },
        { code: "ak", native: "Akan", locale: "ak-GH", short: "AK" },
        { code: "an", native: "Aragonés", locale: "an-ES", short: "AN" },
        { code: "as", native: "অসমীয়া", locale: "as-IN", short: "AS" },
        { code: "ba", native: "Башҡортса", locale: "ba-RU", short: "BA" },
        { code: "bm", native: "Bamanankan", locale: "bm-ML", short: "BM" },
        { code: "bo", native: "བོད་ཡིག", locale: "bo-CN", short: "BO" },
        { code: "ce", native: "Нохчийн", locale: "ce-RU", short: "CE" },
        { code: "ceb", native: "Cebuano", locale: "ceb-PH", short: "CEB" },
        { code: "ckb", native: "کوردیی ناوەندی", locale: "ckb-IQ", short: "CKB", rtl: true },
        { code: "co", native: "Corsu", locale: "co-FR", short: "CO" },
        { code: "cv", native: "Чӑвашла", locale: "cv-RU", short: "CV" },
        { code: "dv", native: "ދިވެހި", locale: "dv-MV", short: "DV", rtl: true },
        { code: "dz", native: "རྫོང་ཁ", locale: "dz-BT", short: "DZ" },
        { code: "ee", native: "Eʋegbe", locale: "ee-GH", short: "EE" },
        { code: "fo", native: "Føroyskt", locale: "fo-FO", short: "FO" },
        { code: "ht", native: "Kreyòl ayisyen", locale: "ht-HT", short: "HT" },
        { code: "jv", native: "Basa Jawa", locale: "jv-ID", short: "JV" },
        { code: "kn", native: "ಕನ್ನಡ", locale: "kn-IN", short: "KN" },
        { code: "ks", native: "کٲشُر", locale: "ks-IN", short: "KS", rtl: true },
        { code: "ky", native: "Кыргызча", locale: "ky-KG", short: "KY" },
        { code: "la", native: "Latina", locale: "la-VA", short: "LA" },
        { code: "lg", native: "Luganda", locale: "lg-UG", short: "LG" },
        { code: "ln", native: "Lingála", locale: "ln-CD", short: "LN" },
        { code: "mg", native: "Malagasy", locale: "mg-MG", short: "MG" },
        { code: "nn", native: "Nynorsk", locale: "nn-NO", short: "NN" },
        { code: "ny", native: "Chichewa", locale: "ny-MW", short: "NY" },
        { code: "om", native: "Afaan Oromoo", locale: "om-ET", short: "OM" },
        { code: "or", native: "ଓଡ଼ିଆ", locale: "or-IN", short: "OR" },
        { code: "os", native: "Ирон", locale: "os-GE", short: "OS" },
        { code: "rm", native: "Rumantsch", locale: "rm-CH", short: "RM" },
        { code: "rw", native: "Kinyarwanda", locale: "rw-RW", short: "RW" },
        { code: "sa", native: "संस्कृतम्", locale: "sa-IN", short: "SA" },
        { code: "sc", native: "Sardu", locale: "sc-IT", short: "SC" },
        { code: "sd", native: "سنڌي", locale: "sd-PK", short: "SD", rtl: true },
        { code: "sn", native: "chiShona", locale: "sn-ZW", short: "SN" },
        { code: "st", native: "Sesotho", locale: "st-LS", short: "ST" },
        { code: "su", native: "Basa Sunda", locale: "su-ID", short: "SU" },
        { code: "tg", native: "Тоҷикӣ", locale: "tg-TJ", short: "TG" },
        { code: "ti", native: "ትግርኛ", locale: "ti-ER", short: "TI" },
        { code: "tk", native: "Türkmençe", locale: "tk-TM", short: "TK" },
        { code: "tn", native: "Setswana", locale: "tn-BW", short: "TN" },
        { code: "tt", native: "Татарча", locale: "tt-RU", short: "TT" },
        { code: "ug", native: "ئۇيغۇرچە", locale: "ug-CN", short: "UG", rtl: true },
        { code: "wo", native: "Wolof", locale: "wo-SN", short: "WO" },
        { code: "yi", native: "ייִדיש", locale: "yi-IL", short: "YI", rtl: true },
        { code: "hmn", native: "Hmoob", locale: "hmn-LA", short: "HMN" },
        { code: "sah", native: "Саха тыла", locale: "sah-RU", short: "SAH", mt: null },
        { code: "ab", native: "Аҧсуа", locale: "ab-GE", short: "AB", mt: "ab" },
        { code: "ace", native: "Bahsa Acèh", locale: "ace-ID", short: "ACE", mt: "ace" },
        { code: "ach", native: "Acholi", locale: "ach-UG", short: "ACH", mt: "ach" },
        { code: "alz", native: "Alur", locale: "alz-UG", short: "ALZ", mt: "alz" },
        { code: "awa", native: "अवधी", locale: "awa-IN", short: "AWA", mt: "awa" },
        { code: "ban", native: "Basa Bali", locale: "ban-ID", short: "BAN", mt: "ban" },
        { code: "btx", native: "Cakap Karo", locale: "btx-ID", short: "BTX", mt: "btx" },
        { code: "bts", native: "Hata Simalungun", locale: "bts-ID", short: "BTS", mt: "bts" },
        { code: "bbc", native: "Hata Batak Toba", locale: "bbc-ID", short: "BBC", mt: "bbc" },
        { code: "bem", native: "Ichibemba", locale: "bem-ZM", short: "BEM", mt: "bem" },
        { code: "bew", native: "Bahasa Betawi", locale: "bew-ID", short: "BEW", mt: "bew" },
        { code: "bho", native: "भोजपुरी", locale: "bho-IN", short: "BHO", mt: "bho" },
        { code: "bik", native: "Bikol", locale: "bik-PH", short: "BIK", mt: "bik" },
        { code: "bua", native: "Буряад", locale: "bua-RU", short: "BUA", mt: "bua" },
        { code: "yue", native: "粵語", locale: "yue-HK", short: "YUE", mt: "yue" },
        { code: "zh-TW", native: "繁體中文", locale: "zh-TW", short: "ZHT", mt: "zh-TW" },
        { code: "crh", native: "Qırımtatarca", locale: "crh-UA", short: "CRH", mt: "crh" },
        { code: "din", native: "Thuɔŋjäŋ", locale: "din-SS", short: "DIN", mt: "din" },
        { code: "doi", native: "डोगरी", locale: "doi-IN", short: "DOI", mt: "doi" },
        { code: "dov", native: "ChiDombe", locale: "dov-ZW", short: "DOV", mt: "dov" },
        { code: "ff", native: "Pulaar", locale: "ff-SN", short: "FF", mt: "ff" },
        { code: "gaa", native: "Ga", locale: "gaa-GH", short: "GAA", mt: "gaa" },
        { code: "cnh", native: "Lai holh", locale: "cnh-MM", short: "CNH", mt: "cnh" },
        { code: "hil", native: "Ilonggo", locale: "hil-PH", short: "HIL", mt: "hil" },
        { code: "hu", native: "Magyar", locale: "hu-HU", short: "HU", mt: "hu" },
        { code: "hrx", native: "Hunsrik", locale: "hrx-BR", short: "HRX", mt: "hrx" },
        { code: "ilo", native: "Ilokano", locale: "ilo-PH", short: "ILO", mt: "ilo" },
        { code: "pam", native: "Kapampangan", locale: "pam-PH", short: "PAM", mt: "pam" },
        { code: "cgg", native: "Rukiga", locale: "cgg-UG", short: "CGG", mt: "cgg" },
        { code: "ktu", native: "Kituba", locale: "ktu-CD", short: "KTU", mt: "ktu" },
        { code: "gom", native: "कोंकणी", locale: "gom-IN", short: "GOM", mt: "gom" },
        { code: "kri", native: "Krio", locale: "kri-SL", short: "KRI", mt: "kri" },
        { code: "ltg", native: "Latgaliešu", locale: "ltg-LV", short: "LTG", mt: "ltg" },
        { code: "lij", native: "Ligure", locale: "lij-IT", short: "LIJ", mt: "lij" },
        { code: "li", native: "Limburgs", locale: "li-NL", short: "LI", mt: "li" },
        { code: "lmo", native: "Lombard", locale: "lmo-IT", short: "LMO", mt: "lmo" },
        { code: "luo", native: "Dholuo", locale: "luo-KE", short: "LUO", mt: "luo" },
        { code: "mai", native: "मैथिली", locale: "mai-IN", short: "MAI", mt: "mai" },
        { code: "mak", native: "Basa Mangkasara'", locale: "mak-ID", short: "MAK", mt: "mak" },
        { code: "ms-Arab", native: "بهاس ملايو (جاوي)", locale: "ms-Arab-MY", short: "MSA", rtl: true, mt: "ms-Arab" },
        { code: "chm", native: "Марий", locale: "chm-RU", short: "CHM", mt: "chm" },
        { code: "mni-Mtei", native: "ꯃꯦꯇꯦꯏꯂꯣꯟ", locale: "mni-Mtei-IN", short: "MNI", mt: "mni-Mtei" },
        { code: "min", native: "Baso Minang", locale: "min-ID", short: "MIN", mt: "min" },
        { code: "lus", native: "Mizo ṭawng", locale: "lus-IN", short: "LUS", mt: "lus" },
        { code: "nr", native: "isiNdebele", locale: "nr-ZA", short: "NR", mt: "nr" },
        { code: "new", native: "नेपाल भाषा", locale: "new-NP", short: "NEW", mt: "new" },
        { code: "nso", native: "Sepedi", locale: "nso-ZA", short: "NSO", mt: "nso" },
        { code: "nus", native: "Thok Naath", locale: "nus-SS", short: "NUS", mt: "nus" },
        { code: "pag", native: "Pangasinan", locale: "pag-PH", short: "PAG", mt: "pag" },
        { code: "pap", native: "Papiamento", locale: "pap-AW", short: "PAP", mt: "pap" },
        { code: "pa-Arab", native: "پنجابی (شاہ مکھی)", locale: "pa-Arab-PK", short: "PAA", rtl: true, mt: "pa-Arab" },
        { code: "rom", native: "Romani", locale: "rom-RO", short: "ROM", mt: "rom" },
        { code: "rn", native: "Ikirundi", locale: "rn-BI", short: "RN", mt: "rn" },
        { code: "sg", native: "Sängö", locale: "sg-CF", short: "SG", mt: "sg" },
        { code: "crs", native: "Seselwa", locale: "crs-SC", short: "CRS", mt: "crs" },
        { code: "shn", native: "ၵႂၢမ်းတႆး", locale: "shn-MM", short: "SHN", mt: "shn" },
        { code: "scn", native: "Sicilianu", locale: "scn-IT", short: "SCN", mt: "scn" },
        { code: "szl", native: "Ślōnski", locale: "szl-PL", short: "SZL", mt: "szl" },
        { code: "ss", native: "SiSwati", locale: "ss-SZ", short: "SS", mt: "ss" },
        { code: "tet", native: "Tetun", locale: "tet-TL", short: "TET", mt: "tet" },
        { code: "ts", native: "Xitsonga", locale: "ts-ZA", short: "TS", mt: "ts" },
        /* Lenguas indígenas y originarias: traducción parcial (en construcción) */
        { code: "nah", native: "Nāhuatl",  locale: "es-MX", short: "NAH", group: "ind", mt: null, ui: true, exp: true, ai: true },
        { code: "yua", native: "Maaya t'aan", locale: "es-MX", short: "YUA", group: "ind", mt: null, exp: true, ai: true },
        { code: "qu",  native: "Runasimi",  locale: "qu-PE", short: "QU",  group: "ind", mt: "qu" },
        { code: "gn",  native: "Avañe'ẽ",   locale: "es-PY", short: "GN",  group: "ind", mt: "gn" },
        { code: "ay",  native: "Aymar aru", locale: "es-BO", short: "AY",  group: "ind", mt: "ay" },
        { code: "arn", native: "Mapudungun", locale: "es-CL", short: "ARN", group: "ind", mt: null },
        { code: "mi",  native: "Te reo Māori", locale: "mi-NZ", short: "MI", group: "ind", mt: "mi" },
        { code: "haw", native: "ʻŌlelo Hawaiʻi", locale: "haw-US", short: "HAW", group: "ind", mt: "haw" },
        { code: "nv",  native: "Diné bizaad", locale: "en-US", short: "NV", group: "ind", mt: null },
        { code: "chr", native: "ᏣᎳᎩ",       locale: "en-US", short: "CHR", group: "ind", mt: null },
        { code: "se",  native: "Davvisámegiella", locale: "se-NO", short: "SE", group: "ind", mt: null },
        { code: "iu",  native: "ᐃᓄᒃᑎᑐᑦ",    locale: "iu-CA", short: "IU",  group: "ind", mt: null },
        { code: "quc", native: "K'iche'", locale: "quc-GT", short: "QUC", group: "ind", mt: null },
        { code: "kek", native: "Q'eqchi'", locale: "es-GT", short: "KEK", group: "ind", mt: null },
        { code: "zap", native: "Diidxazá", locale: "es-MX", short: "ZAP", group: "ind", mt: null },
        { code: "mix", native: "Tu'un savi", locale: "es-MX", short: "MIX", group: "ind", mt: null },
        { code: "oto", native: "Hñähñu", locale: "es-MX", short: "OTO", group: "ind", mt: null },
        { code: "tzo", native: "Bats'i k'op", locale: "es-MX", short: "TZO", group: "ind", mt: null },
        { code: "guc", native: "Wayuunaiki", locale: "es-CO", short: "GUC", group: "ind", mt: null },
        { code: "cr", native: "ᓀᐦᐃᔭᐍᐏᐣ", locale: "cr-CA", short: "CR", group: "ind", mt: null },
        { code: "oj", native: "Anishinaabemowin", locale: "oj-CA", short: "OJ", group: "ind", mt: null },
        { code: "lkt", native: "Lakȟótiya", locale: "lkt-US", short: "LKT", group: "ind", mt: null },
        { code: "kl", native: "Kalaallisut", locale: "kl-GL", short: "KL", group: "ind", mt: null },
        { code: "rap", native: "Rapa Nui", locale: "es-CL", short: "RAP", group: "ind", mt: null },
        { code: "sm", native: "Gagana Sāmoa", locale: "sm-WS", short: "SM", group: "ind", mt: "sm" },
        { code: "to", native: "Lea faka-Tonga", locale: "to-TO", short: "TO", group: "ind", mt: null },
        { code: "fj", native: "Na Vosa Vakaviti", locale: "fj-FJ", short: "FJ", group: "ind", mt: "fj" },
        { code: "ty", native: "Reo Tahiti", locale: "ty-PF", short: "TY", group: "ind", mt: null },
        { code: "tzm", native: "ⵜⴰⵎⴰⵣⵉⵖⵜ", locale: "tzm-MA", short: "TZM", group: "ind", mt: null },
        { code: "ain", native: "アイヌ イタㇰ", locale: "ja-JP", short: "AIN", group: "ind", mt: null },
        { code: "mam", native: "Mam", locale: "mam-GT", short: "MAM", group: "ind", mt: null },
        { code: "hch", native: "Wixárika", locale: "hch-MX", short: "HCH", group: "ind", mt: null },
        { code: "tar", native: "Rarámuri", locale: "tar-MX", short: "TAR", group: "ind", mt: null },
        { code: "mic", native: "Mi'kmaq", locale: "mic-CA", short: "MIC", group: "ind", mt: null },
        { code: "moh", native: "Kanien'kéha", locale: "moh-CA", short: "MOH", group: "ind", mt: null },
        { code: "gil", native: "Taetae ni Kiribati", locale: "gil-KI", short: "GIL", group: "ind", mt: null },
        { code: "mh", native: "Kajin M̧ajeļ", locale: "mh-MH", short: "MH", group: "ind", mt: null },
        { code: "shp", native: "Shipibo-Konibo", locale: "shp-PE", short: "SHP", group: "ind", mt: null },
        { code: "pjt", native: "Pitjantjatjara", locale: "pjt-AU", short: "PJT", group: "ind", mt: null },
        { code: "kab", native: "Taqbaylit", locale: "kab-DZ", short: "KAB", group: "ind", mt: null },
        { code: "tzh", native: "Bats'il k'op (tseltal)", locale: "es-MX", short: "TZH", group: "ind", mt: null },
        { code: "tot", native: "Tutunaku (totonaco)", locale: "es-MX", short: "TOT", group: "ind", mt: null },
        { code: "maa", native: "Ha shuta enima (mazateco)", locale: "es-MX", short: "MAA", group: "ind", mt: null },
        { code: "maz", native: "Jñatrjo (mazahua)", locale: "es-MX", short: "MAZ", group: "ind", mt: null },
        { code: "hus", native: "Tének (huasteco)", locale: "es-MX", short: "HUS", group: "ind", mt: null },
        { code: "ctu", native: "Ch'ol", locale: "es-MX", short: "CTU", group: "ind", mt: null },
        { code: "tsz", native: "P'urhépecha", locale: "es-MX", short: "TSZ", group: "ind", mt: null },
        { code: "mir", native: "Ayuuk (mixe)", locale: "es-MX", short: "MIR", group: "ind", mt: null },
        { code: "tcf", native: "Me'phaa (tlapaneco)", locale: "es-MX", short: "TCF", group: "ind", mt: null },
        { code: "mfy", native: "Yoreme (mayo)", locale: "es-MX", short: "MFY", group: "ind", mt: null },
        { code: "yaq", native: "Yoeme (yaqui)", locale: "es-MX", short: "YAQ", group: "ind", mt: null },
        { code: "trc", native: "Triqui", locale: "es-MX", short: "TRC", group: "ind", mt: null },
        { code: "cso", native: "Chinanteco", locale: "es-MX", short: "CSO", group: "ind", mt: null },
        { code: "zoc", native: "O'de püt (zoque)", locale: "es-MX", short: "ZOC", group: "ind", mt: null },
        { code: "chf", native: "Yokot'an (chontal)", locale: "es-MX", short: "CHF", group: "ind", mt: null },
        { code: "poi", native: "Nuntaha'yi (popoluca)", locale: "es-MX", short: "POI", group: "ind", mt: null },
        { code: "amu", native: "Tzjon non (amuzgo)", locale: "es-MX", short: "AMU", group: "ind", mt: null },
        { code: "crn", native: "Naayeri (cora)", locale: "es-MX", short: "CRN", group: "ind", mt: null },
        { code: "stp", native: "O'dam (tepehuano)", locale: "es-MX", short: "STP", group: "ind", mt: null },
        { code: "pbs", native: "Xi'iuy (pame)", locale: "es-MX", short: "PBS", group: "ind", mt: null },
        { code: "sei", native: "Cmiique iitom (seri)", locale: "es-MX", short: "SEI", group: "ind", mt: null },
        { code: "klb", native: "Kiliwa", locale: "es-MX", short: "KLB", group: "ind", mt: null },
        { code: "ppi", native: "Paipai", locale: "es-MX", short: "PPI", group: "ind", mt: null },
        { code: "dih", native: "Kumiai", locale: "es-MX", short: "DIH", group: "ind", mt: null },
        { code: "coc", native: "Cucapá", locale: "es-MX", short: "COC", group: "ind", mt: null },
        { code: "lac", native: "Hach t'aan (lacandón)", locale: "es-MX", short: "LAC", group: "ind", mt: null },
        { code: "pls", native: "Popoloca", locale: "es-MX", short: "PLS", group: "ind", mt: null },
        { code: "mat", native: "Matlatzinca", locale: "es-MX", short: "MAT", group: "ind", mt: null },
        { code: "ctp", native: "Chatino", locale: "es-MX", short: "CTP", group: "ind", mt: null },
        { code: "cuc", native: "Cuicateco", locale: "es-MX", short: "CUC", group: "ind", mt: null },
        { code: "huv", native: "Ikoots (huave)", locale: "es-MX", short: "HUV", group: "ind", mt: null },
        { code: "toj", native: "Tojolab'al", locale: "es-MX", short: "TOJ", group: "ind", mt: null },
        { code: "kjb", native: "Q'anjob'al", locale: "es-MX", short: "KJB", group: "ind", mt: null },
        { code: "jac", native: "Popti' (jakalteko)", locale: "es-MX", short: "JAC", group: "ind", mt: null },
        { code: "ocu", native: "Tlahuica (ocuilteco)", locale: "es-MX", short: "OCU", group: "ind", mt: null },
        { code: "pia", native: "Ootam (pima bajo)", locale: "es-MX", short: "PIA", group: "ind", mt: null },
        { code: "var", native: "Warijío (guarijío)", locale: "es-MX", short: "VAR", group: "ind", mt: null },
        { code: "kic", native: "Kikapú (kickapoo)", locale: "es-MX", short: "KIC", group: "ind", mt: null },
        { code: "tee", native: "Hamasipini (tepehua)", locale: "es-MX", short: "TEE", group: "ind", mt: null },
        { code: "pei", native: "Úza (chichimeco jonaz)", locale: "es-MX", short: "PEI", group: "ind", mt: null },
        { code: "mhc", native: "Mocho' (motozintleco)", locale: "es-MX", short: "MHC", group: "ind", mt: null },
        { code: "clo", native: "Slijuala sihanuk (chontal de Oaxaca)", locale: "es-MX", short: "CLO", group: "ind", mt: null },
        { code: "coz", native: "Ngiba (chocholteco)", locale: "es-MX", short: "COZ", group: "ind", mt: null },
        { code: "ixc", native: "Ixcateco", locale: "es-MX", short: "IXC", group: "ind", mt: null },
        { code: "ood", native: "O'odham ñiok (pima, tohono)", locale: "es-MX", short: "OOD", group: "ind", mt: null },
        { code: "cak", native: "Kaqchikel", locale: "es-GT", short: "CAK", group: "ind", mt: null },
        { code: "cac", native: "Chuj", locale: "es-GT", short: "CAC", group: "ind", mt: null },
        { code: "ixl", native: "Ixil", locale: "es-GT", short: "IXL", group: "ind", mt: null },
        { code: "cab", native: "Garífuna", locale: "es-HN", short: "CAB", group: "ind", mt: null },
        { code: "miq", native: "Miskitu", locale: "es-NI", short: "MIQ", group: "ind", mt: null },
        { code: "gym", native: "Ngäbere", locale: "es-PA", short: "GYM", group: "ind", mt: null },
        { code: "cuk", native: "Dulegaya (guna)", locale: "es-PA", short: "CUK", group: "ind", mt: null },
        { code: "emp", native: "Emberá bedea", locale: "es-CO", short: "EMP", group: "ind", mt: null },
        { code: "qvi", native: "Kichwa", locale: "es-EC", short: "QVI", group: "ind", mt: "qu" },
        { code: "jiv", native: "Shuar chicham", locale: "es-EC", short: "JIV", group: "ind", mt: null },
        { code: "tca", native: "Tikuna", locale: "es-CO", short: "TCA", group: "ind", mt: null },
        { code: "tob", native: "Qom l'aqtaqa", locale: "es-AR", short: "TOB", group: "ind", mt: null },
        { code: "mzh", native: "Wichí lhämtes", locale: "es-AR", short: "MZH", group: "ind", mt: null },
        { code: "ppl", native: "Nawat (pipil)", locale: "es-SV", short: "PPL", group: "ind", mt: null },
        { code: "mop", native: "Mopán", locale: "es-BZ", short: "MOP", group: "ind", mt: null }
    ];

    /* ¿se puede traducir texto nuevo de/hacia este idioma?
       - con traductor automático (mt) → sí
       - con IA (ai: solo náhuatl y maya, requiere cuenta real con servidor) → sí
       - el resto de lenguas indígenas → no (el texto se queda como se escribió) */
    function aiReady() {
        const b = global.CORO && global.CORO.backend;
        return !!(b && b.aiTranslate && b.active && b.active());
    }

    function isAi(code) {
        const info = LANGS.find((item) => item.code === code);
        return !!(info && info.ai);
    }

    function mtOk(code) {
        const info = LANGS.find((item) => item.code === code);
        if (info && info.ai) { return !!CONFIG.mt && !state.aiDown && aiReady(); }
        return !!CONFIG.mt && !(info && info.mt === null);
    }

    const STORE_KEY = "coro_lang";
    const MT_CACHE_KEY = "coro_mt_cache_v2";

    const script = document.currentScript;
    const BASE = script && script.src
        ? script.src.replace(/[^\/]*$/, "")
        : "../js/";

    const DICT = {};      // DICT[lang][textoEspañol] = traducción
    const CONTENT = {};   // CONTENT[lang][grupo][id] = { campo: texto }

    const state = {
        lang: "es",
        applying: false,
        mtFailedNotified: false
    };

    const CONFIG = {
        mt: true,
        endpoint: "https://api.mymemory.translated.net/get",
        endpoint2: "https://translate.googleapis.com/translate_a/single",
        email: "",          // opcional: sube el límite diario de MyMemory
        maxChunk: 450,
        parallel: 3
    };


    /* ---------- UTILIDADES ---------- */

    function norm(text) {
        return String(text).replace(/\s+/g, " ").trim();
    }

    function hasLetters(text) {
        return /[A-Za-zÀ-ÿ぀-ヿ一-鿿]/.test(text);
    }

    function findLang(code) {
        return LANGS.find((item) => item.code === code);
    }

    function readStored() {
        try {
            const value = localStorage.getItem(STORE_KEY);
            return findLang(value) ? value : null;
        } catch (error) {
            return null;
        }
    }

    function detect() {
        const stored = readStored();
        if (stored) { return stored; }

        const list = navigator.languages || [navigator.language || "es"];

        for (const item of list) {
            const short = String(item).slice(0, 2).toLowerCase();
            if (findLang(short)) { return short; }
        }

        return "es";
    }

    function prefersReducedMotion() {
        return window.matchMedia &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }

    /* Palabras muy comunes en español: sirven para saber si un texto
       sin traducción en el diccionario merece enviarse al traductor. */
    const STOP = new Set([
        "de", "la", "el", "en", "que", "y", "los", "las", "un", "una",
        "con", "para", "por", "tu", "tus", "mi", "se", "del", "al", "más",
        "como", "su", "sus", "este", "esta", "estos", "hay", "ya", "muy",
        "sobre", "entre", "desde", "hasta", "cuando", "donde", "pero", "sin"
    ]);

    function looksSpanish(text) {
        const words = text.toLowerCase().match(/[a-záéíóúñü]+/g) || [];
        if (words.length < 2) { return false; }
        const stops = words.filter((word) => STOP.has(word)).length;
        if (stops >= 1) { return true; }
        return words.length >= 3 && /[áéíóúñ¿¡ü]/i.test(text);
    }


    /* ---------- DICCIONARIOS ---------- */

    function add(code, dict) {
        DICT[code] = Object.assign(DICT[code] || {}, dict);
    }

    function addContent(code, content) {
        CONTENT[code] = CONTENT[code] || {};
        Object.keys(content).forEach((group) => {
            CONTENT[code][group] = Object.assign(
                CONTENT[code][group] || {}, content[group]
            );
        });
    }

    function loadScript(code) {

        if (DICT[code]) { return Promise.resolve(); }

        return new Promise((resolve) => {
            const tag = document.createElement("script");
            tag.src = `${BASE}lang/${code}.js`;
            tag.onload = () => resolve();
            tag.onerror = () => resolve();
            document.head.appendChild(tag);
        });
    }

    function loadLanguage(code) {

        if (code === "es") { return Promise.resolve(); }

        /* el diccionario en inglés sirve, además, como lista de textos de interfaz conocidos */
        return Promise.all([loadScript(code), code === "en" ? null : loadScript("en")]);
    }

    function knownUiText(key) {
        return !!(DICT.en && Object.prototype.hasOwnProperty.call(DICT.en, key));
    }


    /* ---------- PATRONES (textos con números) ---------- */

    const PATTERNS = [
        { id: "ago_min",   re: /^hace (\d+) min$/i },
        { id: "ago_h",     re: /^hace (\d+) h$/i },
        { id: "ago_d",     re: /^hace (\d+) d$/i },
        { id: "ago_days",  re: /^hace (\d+) días$/i },
        { id: "upd_s",     re: /^actualizado hace (\d+) s$/i },
        { id: "upd_min",   re: /^actualizado hace (\d+) min$/i },
        { id: "read_min",  re: /^(\d+) min de lectura$/i },
        { id: "comments_n", re: /^(\d+) comentarios?$/i },
        { id: "results_n", re: /^(\d+) resultados?$/i },
        { id: "members_n", re: /^([\d.,]+[KM]?) miembros$/i },
        { id: "members_dot", re: /^● ([\d.,]+[KM]?) miembros$/i },
        { id: "posts_n", re: /^([\d.,]+[KM]?) publicaciones$/i },
        { id: "followers_n", re: /^([\d.,]+[KM]?) seguidores$/i },
        { id: "communities_n", re: /^(\d+) comunidades$/i },
        { id: "ago_hours", re: /^hace (\d+) horas?$/i },
        { id: "saved_n",   re: /^(\d+) guardad[oa]s?$/i },
        { id: "shown_of",  re: /^mostrando (\d+) de (\d+)$/i },
        { id: "reply_to",  re: /^respondiendo a (.+)$/i },
        { id: "view_n_replies", re: /^ver (\d+) respuestas?$/i },
        { id: "writing_to", re: /^escribe un mensaje a (.+)$/i },
        { id: "new_news",  re: /^nueva noticia: (.+)$/i },
        { id: "published_in", re: /^publicado en (.+)$/i },
        { id: "welcome_n", re: /^bienvenid[oa],? (.+)$/i }
    ];

    function fill(template, match) {
        return template.replace(/\{(\d)\}/g, (all, index) => match[index] ?? "");
    }

    function matchCase(original, translated) {
        const first = original.charAt(0);
        if (
            first && first === first.toUpperCase() &&
            first !== first.toLowerCase()
        ) {
            return translated.charAt(0).toUpperCase() + translated.slice(1);
        }
        return translated;
    }

    /* Los países del formulario de registro llevan bandera: se
       traducen con los nombres oficiales del navegador. */
    function flagToRegion(flag) {
        const points = Array.from(flag).map((char) => char.codePointAt(0));
        if (points.length !== 2 || points.some((p) => p < 0x1F1E6 || p > 0x1F1FF)) {
            return null;
        }
        return String.fromCharCode(
            points[0] - 0x1F1E6 + 65, points[1] - 0x1F1E6 + 65
        );
    }

    function translateCountry(key, node) {

        const select = node.parentElement && node.parentElement.closest("select");

        if (!select || select.id !== "country") { return null; }

        const match = key.match(/^(\p{Regional_Indicator}{2}) (.+)$/u);

        if (!match) { return null; }

        const region = flagToRegion(match[1]);

        try {
            const names = new Intl.DisplayNames([state.lang], { type: "region" });
            const name = region && names.of(region);
            return name ? `${match[1]} ${name}` : null;
        } catch (error) {
            return null;
        }
    }

    /* Devuelve la traducción de un texto o null si no existe. */
    function lookup(key, node) {

        if (state.lang === "es") { return null; }

        const dict = DICT[state.lang];

        if (dict && Object.prototype.hasOwnProperty.call(dict, key)) {
            return dict[key];
        }

        if (dict) {
            for (const pattern of PATTERNS) {
                const match = key.match(pattern.re);
                const template = match && dict[`$${pattern.id}`];
                if (template) {
                    // las partes variables pueden ser nombres propios
                    return matchCase(key, fill(template, match));
                }
            }
        }

        return node ? translateCountry(key, node) : null;
    }

    /* Traducción inmediata para textos escritos en el código. */
    function t(text, vars) {
        const key = norm(text);
        const out = lookup(key, null);
        let result = out == null ? text : out;

        if (vars) {
            Object.keys(vars).forEach((name) => {
                result = result.split(`{${name}}`).join(vars[name]);
            });
        }

        return result;
    }

    function content(group, id, field, fallback) {

        if (state.lang === "es") { return fallback; }

        const item = CONTENT[state.lang] &&
            CONTENT[state.lang][group] &&
            CONTENT[state.lang][group][id];

        return item && item[field] != null ? item[field] : fallback;
    }


    /* ---------- TRADUCTOR AUTOMÁTICO ---------- */

    let mtCache = {};

    try {
        mtCache = JSON.parse(localStorage.getItem(MT_CACHE_KEY) || "{}") || {};
    } catch (error) {
        mtCache = {};
    }

    let mtSaveTimer = null;

    function saveMtCache() {
        clearTimeout(mtSaveTimer);
        mtSaveTimer = setTimeout(() => {
            try {
                const keys = Object.keys(mtCache);
                if (keys.length > 400) {
                    keys.slice(0, keys.length - 300).forEach((k) => delete mtCache[k]);
                }
                localStorage.setItem(MT_CACHE_KEY, JSON.stringify(mtCache));
            } catch (error) { /* almacenamiento lleno: se ignora */ }
        }, 500);
    }

    function cacheKey(text, from, to) {
        return `${from}>${to}:${text}`;
    }

    function decodeEntities(text) {
        const area = document.createElement("textarea");
        area.innerHTML = text;
        return area.value;
    }

    function splitChunks(text) {

        if (text.length <= CONFIG.maxChunk) { return [text]; }

        const parts = text.match(/[^.!?。\n]+[.!?。]*\s*/g) || [text];
        const chunks = [];
        let current = "";

        parts.forEach((part) => {
            if ((current + part).length > CONFIG.maxChunk && current) {
                chunks.push(current);
                current = "";
            }
            current += part;
        });

        if (current) { chunks.push(current); }

        return chunks.flatMap((chunk) => {
            const pieces = [];
            for (let i = 0; i < chunk.length; i += CONFIG.maxChunk) {
                pieces.push(chunk.slice(i, i + CONFIG.maxChunk));
            }
            return pieces;
        });
    }

    let active = 0;
    const waiting = [];

    function schedule(task) {
        return new Promise((resolve, reject) => {
            const run = () => {
                active += 1;
                task().then(resolve, reject).finally(() => {
                    active -= 1;
                    if (waiting.length) { waiting.shift()(); }
                });
            };
            if (active < CONFIG.parallel) { run(); } else { waiting.push(run); }
        });
    }

    function mtCode(code) {
        const info = findLang(code);
        return (info && info.mt) || code;
    }

    async function fetchChunk(chunk, from, to) {

        let url = `${CONFIG.endpoint}?q=${encodeURIComponent(chunk)}` +
            `&langpair=${mtCode(from)}|${mtCode(to)}`;

        if (CONFIG.email) {
            url += `&de=${encodeURIComponent(CONFIG.email)}`;
        }

        try {

            const response = await fetch(url);

            if (!response.ok) { throw new Error(`HTTP ${response.status}`); }

            const data = await response.json();
            const status = Number(data.responseStatus);
            const out = data.responseData && data.responseData.translatedText;

            if (status !== 200 || !out || /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(out)) {
                throw new Error("MT " + status);
            }

            return decodeEntities(out);

        } catch (firstError) {

            /* respaldo: si MyMemory falla o agota su cupo diario, se prueba otro traductor */
            const alt = `${CONFIG.endpoint2}?client=gtx&dt=t&sl=${mtCode(from)}&tl=${mtCode(to)}&q=${encodeURIComponent(chunk)}`;
            const response = await fetch(alt);

            if (!response.ok) { throw firstError; }

            const data = await response.json();
            const out = Array.isArray(data) && Array.isArray(data[0])
                ? data[0].map((part) => (part && part[0]) || "").join("")
                : "";

            if (!out) { throw firstError; }

            return out;
        }
    }

    const inFlight = new Map();

    function cached(text, from, to) {
        return mtCache[cacheKey(text, from, to)] || null;
    }

    function machine(text, from, to) {

        const key = cacheKey(text, from, to);

        if (mtCache[key]) { return Promise.resolve(mtCache[key]); }
        if (inFlight.has(key)) { return inFlight.get(key); }

        /* náhuatl / maya: se traduce con IA (función del servidor, con caché) */
        const viaAi = isAi(from) || isAi(to);

        const job = (viaAi
            ? schedule(() => global.CORO.backend.aiTranslate(text, from, to)).then((out) => [out])
            : Promise.all(
                splitChunks(text).map((chunk) =>
                    schedule(() => fetchChunk(chunk, from, to))
                )
            )
        ).then((pieces) => {
            const result = pieces.join("");
            mtCache[key] = result;
            saveMtCache();
            return result;
        }).finally(() => inFlight.delete(key));

        inFlight.set(key, job);

        return job;
    }

    /* náhuatl / maya: avisa UNA vez con el motivo real, para poder arreglarlo */
    function noteAiFailure(error) {
        state.aiDown = true;
        if (state.aiNotified) { return; }
        state.aiNotified = true;
        if (global.CORO && global.CORO.toast) {
            global.CORO.toast(
                "Traducción con IA no disponible",
                String((error && error.message) || error || "error").slice(0, 160)
            );
        }
    }

    function noteMtFailure() {

        if (state.mtFailedNotified) { return; }

        state.mtFailedNotified = true;

        if (global.CORO && global.CORO.toast) {
            global.CORO.toast(
                t("Traducción automática no disponible"),
                t("Revisa tu conexión. Mientras tanto verás los textos originales.")
            );
        }
    }


    /* ---------- TEXTOS DEL DOCUMENTO ---------- */

    const SKIP_TAGS = new Set([
        "SCRIPT", "STYLE", "TEXTAREA", "CODE", "NOSCRIPT", "TEMPLATE"
    ]);

    const SKIP_SELECTOR = "[data-no-i18n], [data-ugc]";

    const ATTRS = ["placeholder", "title", "aria-label", "alt"];

    function skipNode(parent) {
        return !parent ||
            SKIP_TAGS.has(parent.tagName) ||
            !!parent.closest(SKIP_SELECTOR);
    }

    function keepSpaces(original, translated) {
        const lead = original.match(/^\s*/)[0];
        const tail = original.match(/\s*$/)[0];
        return lead + translated + tail;
    }

    function requestMachine(key, onDone) {

        if (
            state.lang === "es" || !mtOk(state.lang) ||
            key.length < 4 || (!looksSpanish(key) && !knownUiText(key))
        ) {
            return;
        }

        const target = state.lang;
        const hit = cached(key, "es", target);

        if (hit) {
            onDone(hit);
            return;
        }

        machine(key, "es", target)
            .then((out) => { if (state.lang === target) { onDone(out); } })
            .catch((error) => {
                if (isAi(target)) { noteAiFailure(error); return; }
                noteMtFailure();
            });
    }

    function processText(node) {

        const parent = node.parentElement;

        if (skipNode(parent)) { return; }

        let record = node.__coro;

        if (!record || node.nodeValue !== record.shown) {
            record = node.__coro = { orig: node.nodeValue, shown: node.nodeValue };
        }

        const key = norm(record.orig);

        if (!key || !hasLetters(key)) { return; }

        let out = lookup(key, node);
        let next = record.orig;

        if (state.lang !== "es" && out != null) {
            next = keepSpaces(record.orig, out);
        }

        if (next !== node.nodeValue) { node.nodeValue = next; }

        record.shown = node.nodeValue;

        if (state.lang !== "es" && out == null) {
            const original = record.orig;
            requestMachine(key, (result) => {
                if (node.__coro && node.__coro.orig === original) {
                    node.nodeValue = keepSpaces(original, result);
                    node.__coro.shown = node.nodeValue;
                }
            });
        }
    }

    function attributeAllowed(el, name) {
        if (name === "value") {
            return el.tagName === "INPUT" &&
                /^(submit|button)$/i.test(el.getAttribute("type") || "");
        }
        if (name === "content") {
            return el.tagName === "META" &&
                el.getAttribute("name") === "description";
        }
        return true;
    }

    function processAttribute(el, name) {

        if (!el.hasAttribute || !el.hasAttribute(name)) { return; }
        if (!attributeAllowed(el, name)) { return; }
        if (el.closest && el.closest("[data-no-i18n]")) { return; }

        const store = el.__coroAttr = el.__coroAttr || {};
        const current = el.getAttribute(name);
        let record = store[name];

        if (!record || record.shown !== current) {
            record = store[name] = { orig: current, shown: current };
        }

        const key = norm(record.orig);

        if (!key || !hasLetters(key)) { return; }

        const out = lookup(key, null);
        const next = state.lang !== "es" && out != null ? out : record.orig;

        if (next !== current) { el.setAttribute(name, next); }

        record.shown = next;

        if (state.lang !== "es" && out == null) {
            const original = record.orig;
            requestMachine(key, (result) => {
                if (store[name] && store[name].orig === original) {
                    el.setAttribute(name, result);
                    store[name].shown = result;
                }
            });
        }
    }

    function processElement(el) {

        ATTRS.forEach((name) => processAttribute(el, name));

        if (
            el.tagName === "INPUT" &&
            /^(submit|button)$/i.test(el.getAttribute("type") || "")
        ) {
            processAttribute(el, "value");
        }

        if (el.tagName === "META" && el.getAttribute("name") === "description") {
            processAttribute(el, "content");
        }
    }

    function processTree(root) {

        if (root.nodeType === 3) {
            processText(root);
            return;
        }

        if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) {
            return;
        }

        if (root.nodeType === 1) {
            if (root.closest && root.closest(SKIP_SELECTOR)) { return; }
            processElement(root);
        }

        const walker = document.createTreeWalker(
            root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT
        );

        let node = walker.nextNode();

        while (node) {
            if (node.nodeType === 3) {
                processText(node);
            } else {
                processElement(node);
            }
            node = walker.nextNode();
        }

        // contenido de otras personas dentro del árbol
        if (root.querySelectorAll) {
            root.querySelectorAll("[data-ugc]").forEach(applyUgc);
        }
        if (root.nodeType === 1 && root.hasAttribute("data-ugc")) {
            applyUgc(root);
        }
    }


    /* ---------- CONTENIDO DE OTRAS PERSONAS ---------- */

    function ugc(el, text, srcLang) {
        el.dataset.ugc = "1";
        el.dataset.srcLang = srcLang || "es";
        el.__ugcText = String(text ?? "");
        el.__ugcOriginal = false;
        applyUgc(el);
        return el;
    }

    function paintUgc(el, text, translated) {

        el.textContent = text;

        if (!translated) { return; }

        const badge = document.createElement("button");
        badge.type = "button";
        badge.className = "ugc-badge";
        badge.textContent = "🌐";

        const exp = isAi(el.dataset.srcLang || "es") || isAi(state.lang);

        const label = el.__ugcOriginal
            ? t("Ver traducción")
            : exp
                ? t("Traducción experimental con IA, puede tener errores. Toca para ver el original.")
                : t("Traducido automáticamente. Toca para ver el original.");

        badge.title = label;
        badge.setAttribute("aria-label", label);

        el.appendChild(badge);
    }

    function applyUgc(el) {

        const text = el.__ugcText;

        if (text == null) { return; }

        const from = el.dataset.srcLang || "es";
        const to = state.lang;

        el.classList.remove("ugc-translated", "ugc-loading");

        if (from === to || !mtOk(to) || !mtOk(from)) {
            paintUgc(el, text, false);
            return;
        }

        const hit = cached(text, from, to);

        if (hit) {
            el.classList.add("ugc-translated");
            paintUgc(el, el.__ugcOriginal ? text : hit, true);
            return;
        }

        paintUgc(el, text, false);
        el.classList.add("ugc-loading");

        machine(text, from, to)
            .then(() => {
                if (el.__ugcText === text && state.lang === to) {
                    applyUgc(el);
                }
            })
            .catch((error) => {
                el.classList.remove("ugc-loading");
                if (isAi(from) || isAi(to)) { noteAiFailure(error); return; }
                noteMtFailure();
            });
    }

    document.addEventListener("click", (event) => {

        const badge = event.target.closest(".ugc-badge");

        if (!badge) { return; }

        const el = badge.closest("[data-ugc]");

        if (!el) { return; }

        event.preventDefault();
        event.stopPropagation();

        el.__ugcOriginal = !el.__ugcOriginal;
        applyUgc(el);
    });


    /* ---------- OBSERVADOR ---------- */

    let observer = null;

    function observe() {
        observer.observe(document.documentElement, {
            childList: true,
            subtree: true,
            characterData: true,
            attributes: true,
            attributeFilter: ATTRS.concat(["value", "content"])
        });
    }

    function startObserver() {

        observer = new MutationObserver((records) => {

            if (state.lang === "es") {
                records.forEach((record) => {
                    record.addedNodes.forEach((node) => {
                        if (node.nodeType === 1 && node.querySelectorAll) {
                            node.querySelectorAll("[data-ugc]").forEach(applyUgc);
                            if (node.hasAttribute("data-ugc")) { applyUgc(node); }
                        }
                    });
                });
                return;
            }

            observer.disconnect();

            try {
                records.forEach((record) => {
                    if (record.type === "childList") {
                        record.addedNodes.forEach(processTree);
                    } else if (record.type === "characterData") {
                        processText(record.target);
                    } else if (record.type === "attributes") {
                        processAttribute(record.target, record.attributeName);
                    }
                });
            } finally {
                observe();
            }
        });

        observe();
    }

    function runAll() {

        if (observer) { observer.disconnect(); }

        try {
            processTree(document.documentElement);
        } finally {
            if (observer) { observe(); }
        }
    }


    /* ---------- CAMBIO DE IDIOMA ---------- */

    function applyLanguage(code) {

        state.lang = code;
        state.mtFailedNotified = false;

        const info = findLang(code);

        document.documentElement.lang = code;
        document.documentElement.dataset.lang = code;
        document.documentElement.dir = info.rtl ? "rtl" : "ltr";

        runAll();

        document.querySelectorAll("[data-lang-code]").forEach((node) => {
            node.textContent = info.short;
        });

        document.querySelectorAll("#interfaceLanguage").forEach((select) => {
            select.value = code;
        });

        document.dispatchEvent(
            new CustomEvent("coro:langchange", { detail: { lang: code } })
        );

        if (info.exp && state.expShown !== code && global.CORO && global.CORO.toast) {
            state.expShown = code;
            global.CORO.toast(
                "🧪 Traducción experimental",
                "Hecha con IA, puede tener errores. Lo que aún no está traducido se ve en español."
            );
        }
    }

    async function setLang(code, origin) {

        const info = findLang(code);

        if (!info || code === state.lang) { return; }

        try { localStorage.setItem(STORE_KEY, code); } catch (error) { /* ok */ }

        if (global.CORO && global.CORO.culture) { global.CORO.culture.fromLang(code); }

        await loadLanguage(code);

        const root = document.documentElement;

        if (origin && origin.getBoundingClientRect) {
            const box = origin.getBoundingClientRect();
            root.style.setProperty("--vt-x", `${box.left + box.width / 2}px`);
            root.style.setProperty("--vt-y", `${box.top + box.height / 2}px`);
        } else if (origin && typeof origin.x === "number") {
            root.style.setProperty("--vt-x", `${origin.x}px`);
            root.style.setProperty("--vt-y", `${origin.y}px`);
        } else {
            root.style.setProperty("--vt-x", "50vw");
            root.style.setProperty("--vt-y", "40vh");
        }

        if (document.startViewTransition && !prefersReducedMotion()) {
            document.startViewTransition(() => applyLanguage(code));
            return;
        }

        if (!prefersReducedMotion()) {
            document.body.classList.add("lang-fade");
            setTimeout(() => {
                applyLanguage(code);
                requestAnimationFrame(() => document.body.classList.remove("lang-fade"));
            }, 180);
            return;
        }

        applyLanguage(code);
    }


    /* ---------- SELECTOR DE IDIOMA ---------- */

    let picker = null;
    let pickerOrigin = null;

    function buildPicker() {

        const overlay = document.createElement("div");
        overlay.className = "lang-overlay";
        overlay.setAttribute("role", "dialog");
        overlay.setAttribute("aria-modal", "true");
        overlay.setAttribute("aria-labelledby", "langTitle");

        const sheet = document.createElement("div");
        sheet.className = "lang-sheet";

        const close = document.createElement("button");
        close.type = "button";
        close.className = "lang-close";
        close.setAttribute("aria-label", "Cerrar");
        close.textContent = "×";

        const globe = document.createElement("div");
        globe.className = "lang-globe";
        globe.setAttribute("aria-hidden", "true");
        globe.textContent = "🌍";

        const title = document.createElement("h2");
        title.id = "langTitle";
        title.textContent = "Elige tu idioma";

        const intro = document.createElement("p");
        intro.className = "lang-intro";
        intro.textContent =
            "Toda la página, incluidas las publicaciones, se traducirá al instante.";

        const search = document.createElement("input");
        search.type = "search";
        search.className = "lang-search";
        search.placeholder = "Buscar idioma…";
        search.setAttribute("aria-label", "Buscar idioma");
        search.autocomplete = "off";

        const grid = document.createElement("div");
        grid.className = "lang-grid";

        let groupShown = "";

        const isMx = (info) => info.group === "ind" && /-MX$/.test(info.locale);
        const ordered = LANGS.filter((i) => !isMx(i)).concat(LANGS.filter(isMx));

        ordered.forEach((info, index) => {

            const groupKey = isMx(info) ? "mx" : (info.group || (index < 7 ? "main" : "world"));

            if (groupKey !== groupShown) {
                groupShown = groupKey;
                if (groupKey !== "main") {
                    const heading = document.createElement("h3");
                    heading.className = "lang-group";
                    heading.dataset.group = groupKey;
                    heading.textContent = groupKey === "ind"
                        ? "Lenguas indígenas y originarias"
                        : groupKey === "mx"
                            ? "Lenguas indígenas de México"
                            : "Idiomas del mundo";
                    grid.appendChild(heading);
                    if (groupKey === "ind" || groupKey === "mx") {
                        const hint = document.createElement("p");
                        hint.className = "lang-partial-note";
                        hint.dataset.group = groupKey;
                        hint.textContent =
                            "Traducción parcial. Si hablas una de estas lenguas, ayúdanos a completarla.";
                        grid.appendChild(hint);
                    }
                }
            }

            const button = document.createElement("button");
            button.type = "button";
            button.className = "lang-option";
            button.dataset.lang = info.code;
            button.dataset.group = groupKey;
            button.dataset.search = (info.native + " " + info.code + " " + (info.short || "")).toLowerCase();
            button.style.setProperty("--i", Math.min(index, 14));

            const code = document.createElement("span");
            code.className = "lang-code";
            code.setAttribute("data-no-i18n", "");
            code.textContent = info.short;

            const name = document.createElement("span");
            name.className = "lang-name";
            name.setAttribute("data-no-i18n", "");
            name.textContent = info.native;

            const check = document.createElement("span");
            check.className = "lang-check";
            check.setAttribute("aria-hidden", "true");
            check.textContent = "✓";

            /* 🤖 = la traducción la hace un traductor automático · ✍ = interfaz escrita a mano (pendiente de revisión) */
            const tagKind = info.group === "ind" ? (info.exp ? "🧪" : (info.ui ? "✍" : (info.mt ? "🤖" : ""))) : "";
            if (tagKind) {
                const tag = document.createElement("span");
                tag.className = "lang-tag";
                tag.setAttribute("data-no-i18n", "");
                tag.title = info.exp ? "Traducción experimental hecha con IA (puede tener errores)" : (info.ui ? "Interfaz traducida a mano" : "Traducción automática");
                tag.textContent = tagKind;
                button.append(code, name, tag, check);
            } else {
                button.append(code, name, check);
            }
            button.addEventListener("click", () => {
                const box = button.getBoundingClientRect();
                const origin = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
                closePicker();
                setLang(info.code, origin);
            });

            grid.appendChild(button);
        });

        search.addEventListener("input", () => {
            const q = search.value.trim().toLowerCase();
            const seen = {};
            grid.querySelectorAll(".lang-option").forEach((button) => {
                const show = !q || button.dataset.search.includes(q);
                button.hidden = !show;
                if (show) { seen[button.dataset.group] = true; }
            });
            grid.querySelectorAll(".lang-group, .lang-partial-note").forEach((node) => {
                node.hidden = !seen[node.dataset.group];
            });
        });

        const note = document.createElement("p");
        note.className = "lang-note";
        note.textContent =
            "Las publicaciones y comentarios de otras personas se traducen automáticamente y pueden tener errores. Toca el 🌐 junto a un texto para ver el original.";

        const culture = global.CORO && global.CORO.culture
            ? global.CORO.culture.buildSection() : null;

        sheet.append(close, globe, title, intro, search, grid);
        if (culture) { sheet.appendChild(culture); }
        sheet.appendChild(note);
        overlay.appendChild(sheet);

        close.addEventListener("click", closePicker);

        overlay.addEventListener("click", (event) => {
            if (event.target === overlay) { closePicker(); }
        });

        return overlay;
    }

    function markCurrent() {
        if (!picker) { return; }
        picker.querySelectorAll(".lang-option").forEach((button) => {
            const on = button.dataset.lang === state.lang;
            button.classList.toggle("current", on);
            button.setAttribute("aria-pressed", String(on));
        });
    }

    function onPickerKey(event) {
        if (event.key === "Escape") { closePicker(); }
    }

    function openPicker(origin) {

        if (!picker) {
            picker = buildPicker();
            document.body.appendChild(picker);
        }

        pickerOrigin = origin || document.activeElement;
        markCurrent();

        requestAnimationFrame(() => picker.classList.add("open"));
        document.addEventListener("keydown", onPickerKey);

        const current = picker.querySelector(".lang-option.current");
        if (current) { setTimeout(() => current.focus(), 60); }
    }

    function closePicker() {

        if (!picker) { return; }

        picker.classList.remove("open");
        document.removeEventListener("keydown", onPickerKey);

        if (pickerOrigin && pickerOrigin.focus) {
            try { pickerOrigin.focus({ preventScroll: true }); } catch (error) { /* ok */ }
        }
    }

    const OPENERS =
        "[data-open-lang], .language-button, .language-btn, #languageButton, #languageBtn";

    document.addEventListener("click", (event) => {

        const button = event.target.closest(OPENERS);

        if (!button) { return; }

        event.preventDefault();
        event.stopPropagation();
        openPicker(button);

    }, true);


    /* ---------- INICIO ---------- */

    function init() {

        startObserver();

        state.lang = "es";

        const wanted = detect();

        if (wanted === "es") {
            document.documentElement.lang = "es";
            document.querySelectorAll("[data-lang-code]").forEach((node) => {
                node.textContent = "ES";
            });
            return;
        }

        loadLanguage(wanted).then(() => applyLanguage(wanted));
    }

    // Diccionario del idioma guardado: se carga antes de pintar la página.
    const initial = detect();

    if (initial !== "es" && document.readyState === "loading") {
        document.write(
            `<script src="${BASE}lang/${initial}.js"><\/script>`
        );
    }

    function boot() {
        if (initial !== "es" && DICT[initial]) {
            startObserver();
            applyLanguage(initial);
        } else {
            init();
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot);
    } else {
        boot();
    }


    /* Texto en el idioma original (antes de traducir) de un elemento. */
    function original(el) {

        if (el.__ugcText != null) { return el.__ugcText; }

        let out = "";
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        let node = walker.nextNode();

        while (node) {
            if (!node.parentElement || !node.parentElement.closest(".ugc-badge")) {
                out += node.__coro ? node.__coro.orig : node.nodeValue;
            }
            node = walker.nextNode();
        }

        return norm(out);
    }


    /* ---------- API ---------- */

    global.CORO_I18N = { add, addContent };

    global.CORO = global.CORO || {};

    global.CORO.i18n = {
        LANGS,
        config: CONFIG,
        get lang() { return state.lang; },
        locale() { return (findLang(state.lang) || LANGS[0]).locale; },
        setLang,
        openPicker,
        closePicker,
        t,
        content,
        ugc,
        applyUgc,
        original,
        machine,
        refresh: runAll
    };

})(window);
