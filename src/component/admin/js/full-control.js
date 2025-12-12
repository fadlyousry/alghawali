

// js/full-control.js
import { supabase } from './supabaseConfig.js'

// جلب النصوص
export async function init() {
  console.log("✅ تم تحميل الصفحة الرئيسية");
  
  try {
    // جلب النصوص
    const { data: texts, error: textsError } = await supabase.from("site_texts").select("*");
    
    if (textsError) {
      console.error("❌ خطأ في جلب النصوص:", textsError);
      return;
    }

    if (texts) {
      texts.forEach((t) => {
        const el = document.getElementById(t.key);
        if (el) {
          if (el.tagName === "INPUT" && el.type === "file") {
            return;
          }
          if (el.tagName === "TEXTAREA" || el.tagName === "INPUT") {
            el.value = t.value || "";
          } else {
            el.innerText = t.value || "";
          }
        }
      });
    }

    // جلب الصور
    const { data: imgs, error: imgsError } = await supabase.from("site_images").select("*");
    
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

    console.log("✅ تم تحميل جميع البيانات بنجاح");
  } catch (error) {
    console.error("❌ خطأ غير متوقع:", error);
  }
}
      function previewImg(type) {
        const file = document.getElementById(type + "File").files[0];
        const img = document.getElementById(type + "Img");

        if (file) {
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");
          const tempImg = new Image();

          tempImg.onload = function () {
            const maxWidth = 800;
            const maxHeight = 600;
            let { width, height } = tempImg;

            if (width > maxWidth || height > maxHeight) {
              const ratio = Math.min(maxWidth / width, maxHeight / height);
              width *= ratio;
              height *= ratio;
            }

            canvas.width = width;
            canvas.height = height;
            ctx.drawImage(tempImg, 0, 0, width, height);

            const compressedData = canvas.toDataURL("image/jpeg", 0.7);
            img.src = compressedData;
          };

          const reader = new FileReader();
          reader.onload = function (e) {
            tempImg.src = e.target.result;
          };
          reader.readAsDataURL(file);
        }
      }
      async function saveImg(type) {
        const fileInput = document.getElementById(type + "File");
        const file = fileInput.files[0];

        if (!file) {
          alert("الرجاء اختيار صورة أولاً");
          return;
        }

        const bucket = "site_images";

        try {
          // 1️⃣ جلب رابط الصورة القديمة من قاعدة البيانات
          const { data: oldImg } = await supabase
            .from("site_images")
            .select("url")
            .eq("key", type)
            .single();

          // 2️⃣ حذف الصورة القديمة من Storage إن وُجدت
          if (oldImg && oldImg.url) {
            const oldPath = oldImg.url.split("/").pop();
            await supabase.storage.from(bucket).remove([oldPath]);
            console.log("🗑️ تم حذف الصورة القديمة:", oldPath);
          }

          // 3️⃣ تجهيز اسم ملف جديد وفريد لتفادي الكاش
          const fileExt = file.name.split(".").pop();
          const fileName = `${type}_${Date.now()}.${fileExt}`;

          // 4️⃣ رفع الصورة الجديدة
          const { error: uploadError } = await supabase.storage
            .from(bucket)
            .upload(fileName, file, {
              cacheControl: "0", // يعطّل الكاش مؤقتاً
              upsert: false, // لأننا نحذف القديم أصلاً
            });

          if (uploadError) throw uploadError;

          // 5️⃣ الحصول على الرابط العام الجديد
          const { data: publicUrlData } = supabase.storage
            .from(bucket)
            .getPublicUrl(fileName);
          const imageUrl = publicUrlData.publicUrl;

          // 6️⃣ تحديث الجدول بالرابط الجديد (يستبدل الصف القديم)
          const { error: dbError } = await supabase
            .from("site_images")
            .upsert(
              { key: type, url: imageUrl, updated_at: new Date() },
              { onConflict: "key" }
            );

          if (dbError) throw dbError;

          // 7️⃣ تحديث الصورة في واجهة المستخدم
          document.getElementById(type + "Img").src =
            imageUrl + "?cb=" + Date.now();

          alert("✅ تم تحديث الصورة بنجاح!");
        } catch (error) {
          console.error("❌ خطأ أثناء رفع الصورة:", error);
          alert("حدث خطأ أثناء رفع الصورة");
        }
      }

      // Text handling
      //
async function saveText(section) {
  const inputs = document.querySelectorAll(`input[id^='${section}'], textarea[id^='${section}']`);
  const updates = [];

  inputs.forEach((el) => {
    // ❌ تجاهل حقول رفع الصور
    if (el.type === "file") return;

    const value = el.value?.trim() || "";
    updates.push({
      section,
      key: el.id,
      value,
    });
  });

  if (updates.length === 0) {
    alert("⚠️ لا يوجد بيانات صالحة للحفظ في هذا القسم");
    return;
  }

  const { error } = await supabase
    .from("site_texts")
    .upsert(updates, { onConflict: "key" });

  if (error) {
    console.error("❌ خطأ أثناء الحفظ:", error);
    alert("❌ حدث خطأ أثناء حفظ النصوص");
  } else {
    alert("✅ تم حفظ النصوص بنجاح!");
  }
}


      // 🧩 تحميل جميع النصوص عند فتح الصفحة
      async function loadTexts() {
        const { data, error } = await supabase
          .from("site_texts")
          .select("key, value");
        if (error) {
          console.error("❌ خطأ أثناء تحميل النصوص:", error);
          return;
        }

        if (data && data.length > 0) {
          data.forEach(({ key, value }) => {
            const el = document.getElementById(key);
            if (el) el.value = value;
          });
        }
      }

      // 🚀 تحميل النصوص عند فتح الصفحة
      window.addEventListener("DOMContentLoaded", loadTexts);

      // Export/Import settings
      function exportSettings() {
        const settings = {};
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key.startsWith("site")) {
            settings[key] = localStorage.getItem(key);
          }
        }

        const blob = new Blob([JSON.stringify(settings, null, 2)], {
          type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "alghawali-settings.json";
        a.click();
        URL.revokeObjectURL(url);
      }

      function importSettings() {
        const file = document.getElementById("importFile").files[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = function (e) {
            try {
              const settings = JSON.parse(e.target.result);
              Object.keys(settings).forEach((key) => {
                localStorage.setItem(key, settings[key]);
              });
              alert("تم استيراد الإعدادات بنجاح!");
              location.reload();
            } catch (error) {
              alert("خطأ في ملف الإعدادات");
            }
          };
          reader.readAsText(file);
        }
      }

// جعل الدوال متاحة عالمياً
window.previewImg = previewImg;
window.saveImg = saveImg;
window.saveText = saveText;
window.exportSettings = exportSettings;
window.importSettings = importSettings;