// ✅ استدعاء مكتبة Supabase
import { supabase } from './supabaseConfig.js';
const bucket = "site_images";

export async function init() {
    console.log("✅ تم تحميل الصفحة الرئيسية");

    try {
        // التحقق من هيكل الجدول أولاً
        const tableOk = await checkTableStructure();
        if (!tableOk) {
            console.warn("⚠️ مشكلة في هيكل جدول الباقات");
        }

        // جلب النصوص
        const { data: texts, error: textsError } = await supabase
            .from("site_texts")
            .select("*");

        if (textsError) {
            console.error("❌ خطأ في جلب النصوص:", textsError);
        } else if (texts) {
            texts.forEach((t) => {
                const el = document.getElementById(t.key);
                if (el) {
                    if (el.tagName === "INPUT" && el.type === "file") return;
                    if (el.tagName === "TEXTAREA" || el.tagName === "INPUT") {
                        el.value = t.value || "";
                    } else {
                        el.innerText = t.value || "";
                    }
                }
            });
        }

        // جلب الصور
        const { data: imgs, error: imgsError } = await supabase
            .from("site_images")
            .select("*");

        if (imgsError) {
            console.error("❌ خطأ في جلب الصور:", imgsError);
            return;
        }

        if (imgs) {
            imgs.forEach((i) => {
                const imgEl = document.getElementById(i.key + "Img");
                if (imgEl) {
                    imgEl.src = i.url || "../../assets/images/defualt.png";
                }
            });
        }

        // جلب الباقات
        await loadPackages();
    } catch (error) {
        console.error("❌ خطأ غير متوقع:", error);
    }
}

// دالة منفصلة لتحميل الباقات
async function loadPackages() {
    try {
        const { data: packages, error: packagesError } = await supabase
            .from("site_packages_cleaning")
            .select("*")
            .order("key", { ascending: true });

        if (packagesError) throw packagesError;

        if (!packages || packages.length === 0) {
            console.warn("⚠️ لا توجد باقات محفوظة بعد.");
            return;
        }

        packages.forEach((p) => {
            // استخراج الرقم من المفتاح (cleaningPackage1, cleaningPackage2, etc)
            const numMatch = p.key.match(/cleaningPackage(\d+)/);
            if (!numMatch) return;

            const num = numMatch[1];

            const nameEl = document.getElementById(`cleaningPackage${num}Name`);
            const priceEl = document.getElementById(`cleaningPackage${num}Price`);
            const periodEl = document.getElementById(`cleaningPackage${num}Period`);
            const serviceEl = document.getElementById(`cleaningPackage${num}Service`);
            const featuresEl = document.getElementById(
                `cleaningPackage${num}Features`
            );

            if (!nameEl || !priceEl || !periodEl || !serviceEl || !featuresEl) {
                console.warn(`⚠️ تجاهل الباقة ${p.key} (العناصر غير موجودة)`);
                return;
            }

            // تعبئة القيم
            nameEl.value = p.name || "";
            priceEl.value = p.price || "";
            periodEl.value = p.period || "";
            serviceEl.value = p.service || "";

            // معالجة المميزات
            if (Array.isArray(p.features)) {
                featuresEl.value = p.features.join("\n");
            } else if (typeof p.features === "string") {
                featuresEl.value = p.features;
            } else {
                featuresEl.value = "";
            }
        });

        console.log(`✅ تم تحميل ${packages.length} باقة بنجاح!`);
    } catch (error) {
        console.error("❌ خطأ أثناء تحميل الباقات:", error);
    }
}

// 🖼️ رفع الصورة إلى Supabase وتحديث الجدول
window.saveImg = async function (type) {
    const fileInput = document.getElementById(type + "File");
    const file = fileInput.files[0];

    if (!file) {
        alert("الرجاء اختيار صورة أولاً");
        return;
    }

    try {
        // حذف الصورة القديمة إن وجدت
        const { data: oldImg } = await supabase
            .from("site_images")
            .select("url")
            .eq("key", type)
            .single();

        if (oldImg?.url) {
            const oldPath = oldImg.url.split("/").pop();
            await supabase.storage.from(bucket).remove([oldPath]);
        }

        // رفع الجديدة
        const fileExt = file.name.split(".").pop();
        const fileName = `${type}_${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
            .from(bucket)
            .upload(fileName, file, { upsert: false });

        if (uploadError) throw uploadError;

        // الحصول على الرابط العام
        const { data: publicUrlData } = supabase.storage
            .from(bucket)
            .getPublicUrl(fileName);
        const imageUrl = publicUrlData.publicUrl;

        // تحديث الجدول site_images
        const { error: dbError } = await supabase.from("site_images").upsert(
            {
                key: type,
                url: imageUrl,
                updated_at: new Date(),
            },
            { onConflict: "key" }
        );

        if (dbError) throw dbError;

        document.getElementById(type + "Img").src = imageUrl + "?cb=" + Date.now();
        alert("✅ تم رفع الصورة وتحديثها بنجاح!");
    } catch (error) {
        console.error("❌ خطأ أثناء رفع الصورة:", error);
        alert("حدث خطأ أثناء رفع الصورة");
    }
};

// 📝 حفظ النصوص
window.saveCleaningTexts = async function (section) {
    try {
        let updates = [];

        if (section === "hero") {
            updates = [
                {
                    section,
                    key: "cleaningHeroTitle",
                    value: document.getElementById("cleaningHeroTitle").value,
                },
                {
                    section,
                    key: "cleaningHeroSubtitle",
                    value: document.getElementById("cleaningHeroSubtitle").value,
                },
            ];
        } else if (section === "services") {
            updates = [
                {
                    section,
                    key: "cleaningServicesIntroTitle",
                    value: document.getElementById("cleaningServicesIntroTitle").value,
                },
                {
                    section,
                    key: "cleaningServicesIntroText",
                    value: document.getElementById("cleaningServicesIntroText").value,
                },
            ];
        } else if (section === "packages") {
            updates = [
                {
                    section,
                    key: "cleaningPackagesTitle",
                    value: document.getElementById("cleaningPackagesTitle").value,
                },
                {
                    section,
                    key: "cleaningPackagesSubtitle",
                    value: document.getElementById("cleaningPackagesSubtitle").value,
                },
            ];
        }

        const { error } = await supabase.from("site_texts").upsert(updates, {
            onConflict: "key",
        });

        if (error) throw error;

        alert("✅ تم حفظ النصوص بنجاح!");
    } catch (error) {
        console.error("❌ خطأ أثناء حفظ النصوص:", error);
        alert("حدث خطأ أثناء الحفظ");
    }
};

// 💼 حفظ بيانات الباقة



// 💼 حفظ باستخدام Fetch مباشرة (بدون Supabase client)
window.saveCleaningPackage = async function (num) {
    try {
        const packageData = {
            key: `cleaningPackage${num}`,
            name: document.getElementById(`cleaningPackage${num}Name`).value.trim(),
            price: document.getElementById(`cleaningPackage${num}Price`).value.trim(),
            period: document.getElementById(`cleaningPackage${num}Period`).value.trim(),
            service: document.getElementById(`cleaningPackage${num}Service`).value.trim(),
            features: document.getElementById(`cleaningPackage${num}Features`).value
                .split('\n')
                .map(f => f.trim())
                .filter(f => f !== '')
        };

        const response = await fetch('https://ieqyeyiswztykolbcrzm.supabase.co/rest/v1/site_packages_cleaning', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
                'Prefer': 'resolution=merge-duplicates'
            },
            body: JSON.stringify(packageData)
        });

        if (response.ok) {
            console.log("✅ تم حفظ الباقة بنجاح!");
            alert("✅ تم حفظ الباقة بنجاح!");
        } else {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
    } catch (error) {
        console.error("❌ خطأ أثناء حفظ الباقة:", error);
        alert("❌ حدث خطأ أثناء حفظ الباقة: " + error.message);
    }
};
// window.saveCleaningPackage = async function (num) {
//     try {
//         console.log(`💾 محاولة حفظ الباقة ${num}...`);

//         const rawFeatures = document.getElementById(
//             `cleaningPackage${num}Features`
//         ).value;

//         // تحويل النص إلى مصفوفة
//         const featuresArray = rawFeatures
//             .split(/\n/)
//             .map((f) => f.trim())
//             .filter((f) => f !== "");

//         const packageKey = `cleaningPackage${num}`;

//         const packageData = {
//             key: packageKey,
//             name: document.getElementById(`cleaningPackage${num}Name`).value.trim(),
//             price: document.getElementById(`cleaningPackage${num}Price`).value.trim(),
//             period: document
//                 .getElementById(`cleaningPackage${num}Period`)
//                 .value.trim(),
//             service: document
//                 .getElementById(`cleaningPackage${num}Service`)
//                 .value.trim(),
//             features: featuresArray,
//             created_at: new Date().toISOString(),
//         };

//         console.log("📦 بيانات الباقة:", packageData);

//         // حفظ في Supabase
//         const { data, error } = await supabase
//             .from("site_packages_cleaning")
//             .upsert(packageData, {
//                 onConflict: "key",
//             });

//         if (error) {
//             console.error("❌ خطأ Supabase:", error);
//             throw error;
//         }

//         console.log("✅ تم حفظ الباقة بنجاح!");
//         alert("✅ تم حفظ الباقة بنجاح!");
//     } catch (error) {
//         console.error("❌ خطأ أثناء حفظ الباقة:", error);
//         alert("❌ حدث خطأ أثناء حفظ الباقة: " + error.message);
//     }
// };

async function checkTableStructure() {
    try {
        // جلب عينة من البيانات للتحقق من الهيكل
        const { data, error } = await supabase
            .from("site_packages_cleaning")
            .select("*")
            .limit(1);

        if (error) {
            console.error("❌ خطأ في هيكل الجدول:", error);
            return false;
        }

        console.log("✅ هيكل الجدول صحيح");
        return true;
    } catch (error) {
        console.error("❌ فشل التحقق من هيكل الجدول:", error);
        return false;
    }
}

// 🔄 تحميل البيانات عند فتح الصفحة
document.addEventListener("DOMContentLoaded", function () {
    init();
});
