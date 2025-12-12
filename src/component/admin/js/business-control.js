// js/business-control.js
// استخدم هذا:
import { supabase } from './supabaseConfig.js';

export async function init() {
  console.log("✅ تم تحميل لوحة تحكم Business");

  try {
    // جلب البيانات الأساسية
    await loadSavedData();

    // جلب الخدمات والمميزات
    await loadServices();
    await loadWhyFeatures();

    console.log("✅ تم تحميل جميع بيانات Business بنجاح");
  } catch (error) {
    console.error("❌ خطأ في تحميل بيانات Business:", error);
  }
}

// Default services data
const defaultServices = [
  {
    icon: "fas fa-building",
    title: "تأسيس الشركات",
    desc: "نساعدك في تأسيس شركتك بجميع الأنواع والأشكال القانونية في دولة الإمارات",
    features: ["رخصة تجارية", "فتح حساب بنكي", "استشارات قانونية"],
  },
  {
    icon: "fas fa-file-contract",
    title: "المعاملات الحكومية",
    desc: "إنجاز جميع المعاملات الحكومية والرسمية بسرعة ودقة عالية",
    features: ["تأشيرات", "إمارات آي دي", "رخص القيادة"],
  },
  {
    icon: "fas fa-print",
    title: "خدمات الطباعة",
    desc: "طباعة احترافية لجميع أنواع المستندات والمواد التسويقية",
    features: ["طباعة ملونة", "بروشورات", "كروت شخصية"],
  },
  {
    icon: "fas fa-language",
    title: "خدمات الترجمة",
    desc: "ترجمة معتمدة لجميع أنواع المستندات الرسمية والتجارية",
    features: ["ترجمة معتمدة", "تصديق", "عدة لغات"],
  },
  {
    icon: "fas fa-balance-scale",
    title: "الاستشارات القانونية",
    desc: "استشارات قانونية متخصصة في القانون الإماراتي والتجاري",
    features: ["استشارات", "عقود", "قضايا تجارية"],
  },
  {
    icon: "fas fa-calculator",
    title: "الخدمات المحاسبية",
    desc: "خدمات محاسبية شاملة لإدارة أموال شركتك بكفاءة",
    features: ["مسك دفاتر", "ضرائب", "تقارير مالية"],
  },
  {
    icon: "fas fa-certificate",
    title: "تراخيص الأعمال",
    desc: "الحصول على جميع أنواع التراخيص التجارية والمهنية",
    features: ["رخصة تجارية", "رخصة مهنية", "تجديد"],
  },
  {
    icon: "fas fa-stamp",
    title: "تصديق الوثائق",
    desc: "تصديق جميع أنواع الوثائق من الجهات المختصة",
    features: ["تصديق رسمي", "وزارة الخارجية", "سفارات"],
  },
  {
    icon: "fas fa-shield-alt",
    title: "خدمات التأمين",
    desc: "جميع أنواع التأمين للأفراد والشركات",
    features: ["تأمين طبي", "تأمين سيارات", "تأمين شركات"],
  },
  {
    icon: "fas fa-home",
    title: "الخدمات العقارية",
    desc: "خدمات عقارية شاملة للبيع والشراء والإيجار",
    features: ["بيع وشراء", "إيجار", "تقييم عقاري"],
  },
  {
    icon: "fas fa-plane",
    title: "خدمات السفر",
    desc: "حجز تذاكر الطيران والفنادق وتنظيم الرحلات",
    features: ["حجز طيران", "فنادق", "رحلات سياحية"],
  },
  {
    icon: "fas fa-bullhorn",
    title: "التسويق الرقمي",
    desc: "خدمات التسويق الإلكتروني وإدارة وسائل التواصل الاجتماعي",
    features: ["سوشيال ميديا", "إعلانات", "تصميم مواقع"],
  },
];

const whyFeatures = [
  {
    icon: "fas fa-clock",
    title: "سرعة في الإنجاز",
    desc: "نلتزم بالمواعيد المحددة ونضمن إنجاز معاملاتك في أسرع وقت",
  },
  {
    icon: "fas fa-users",
    title: "فريق متخصص",
    desc: "فريق من الخبراء والمتخصصين في جميع المجالات",
  },
  {
    icon: "fas fa-handshake",
    title: "أسعار تنافسية",
    desc: "أفضل الأسعار في السوق مع ضمان الجودة",
  },
  {
    icon: "fas fa-headset",
    title: "دعم مستمر",
    desc: "خدمة عملاء متاحة 24/7 لمساعدتك في أي وقت",
  },
];

// Load services on page load
document.addEventListener("DOMContentLoaded", function () {
  loadServices();
  loadWhyFeatures();
  loadSavedData();
});

async function loadServices() {
  try {
    // جلب البيانات من Supabase
    const { data: savedServices, error } = await supabase
      .from("site_services")
      .select("*")
      .order("id", { ascending: true });

    let servicesToLoad = defaultServices;

    if (!error && savedServices && savedServices.length > 0) {
      // تحويل البيانات من Supabase إلى التنسيق المطلوب
      servicesToLoad = savedServices.map((service) => ({
        icon: service.icon || "fas fa-building",
        title: service.title || "خدمة جديدة",
        desc: service.description || "وصف الخدمة",
        features: Array.isArray(service.features)
          ? service.features
          : typeof service.features === "string"
          ? service.features.split(",").map((f) => f.trim())
          : [],
      }));
    }

    const grid = document.getElementById("servicesGrid");
    grid.innerHTML = "";

    servicesToLoad.forEach((service, index) => {
      const serviceCard = `
        <div class="service-card">
          <div class="service-header">
            <div class="service-icon">
              <i class="${service.icon}"></i>
            </div>
            <h3 class="service-title">${service.title}</h3>
          </div>
          <div class="form-group">
            <input type="text" class="form-control mb-2" id="serviceTitle${index}" value="${
        service.title
      }" placeholder="عنوان الخدمة">
          </div>
          <div class="form-group">
            <textarea class="form-control mb-2" id="serviceDesc${index}" rows="3" placeholder="وصف الخدمة">${
        service.desc
      }</textarea>
          </div>
          <div class="form-group">
            <label class="form-label">الميزات (مفصولة بفاصلة)</label>
            <input type="text" class="form-control" id="serviceFeatures${index}" value="${service.features.join(
        ", "
      )}" placeholder="ميزة 1, ميزة 2, ميزة 3">
          </div>
          <div class="form-group">
            <label class="form-label">أيقونة الخدمة</label>
            <input type="text" class="form-control" id="serviceIcon${index}" value="${
        service.icon
      }" placeholder="fas fa-building">
          </div>
          <div class="service-actions">
            <button class="btn btn-danger btn-sm" onclick="removeService(${index})">
              <i class="fas fa-trash"></i> حذف الخدمة
            </button>
          </div>
        </div>
      `;
      grid.innerHTML += serviceCard;
    });
  } catch (error) {
    console.error("❌ خطأ في تحميل الخدمات:", error);
  }
}

async function loadWhyFeatures() {
  try {
    // جلب البيانات من Supabase
    const { data: savedFeatures, error } = await supabase
      .from("site_why_features")
      .select("*")
      .order("id", { ascending: true });

    let featuresToLoad = whyFeatures;

    if (!error && savedFeatures && savedFeatures.length > 0) {
      featuresToLoad = savedFeatures.map((feature) => ({
        icon: feature.icon || "fas fa-clock",
        title: feature.title || "ميزة جديدة",
        desc: feature.description || "وصف الميزة",
      }));
    }

    const container = document.getElementById("whyFeatures");
    container.innerHTML = "";

    featuresToLoad.forEach((feature, index) => {
      const featureCard = `
        <div class="feature-card">
          <div class="feature-icon">
            <i class="${feature.icon}"></i>
          </div>
          <div class="form-group">
            <input type="text" class="form-control mb-2" id="featureTitle${index}" value="${feature.title}" placeholder="عنوان الميزة">
          </div>
          <div class="form-group">
            <textarea class="form-control mb-2" id="featureDesc${index}" rows="2" placeholder="وصف الميزة">${feature.desc}</textarea>
          </div>
          <div class="form-group">
            <input type="text" class="form-control" id="featureIcon${index}" value="${feature.icon}" placeholder="fas fa-clock">
          </div>
        </div>
      `;
      container.innerHTML += featureCard;
    });
  } catch (error) {
    console.error("❌ خطأ في تحميل المميزات:", error);
  }
}

function previewHeroBg() {
  const file = document.getElementById("heroBgFile").files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function (e) {
      document.getElementById("heroBgPreview").src = e.target.result;
    };
    reader.readAsDataURL(file);
  }
}

async function saveHeroSettings() {
  try {
    // حفظ النصوص
    await saveHeroTexts();
    
    // حفظ الصورة إذا وجدت
    const fileInput = document.getElementById("heroBgFile");
    if (fileInput.files[0]) {
      await saveHeroImage();
    }
    
    alert("✅ تم حفظ إعدادات البانر بنجاح!");
  } catch (error) {
    console.error("❌ خطأ في حفظ إعدادات البانر:", error);
    alert("❌ حدث خطأ أثناء الحفظ");
  }
}

async function saveHeroTexts() {
  const title = document.getElementById("businessheroTitle").value;
  const subtitle = document.getElementById("businessheroSubtitle").value;

  const updates = [
    { key: "businessheroTitle", value: title, section: "hero" },
    { key: "businessheroSubtitle", value: subtitle, section: "hero" },
  ];

  const { error } = await supabase
    .from("site_texts")
    .upsert(updates, { onConflict: "key" });

  if (error) throw error;
}

async function saveHeroImage() {
  const fileInput = document.getElementById("heroBgFile");
  const file = fileInput.files[0];
  const bucket = "site_images";

  if (!file) return;

  // 1️⃣ جلب رابط الصورة القديمة
  const { data: oldImg } = await supabase
    .from("site_images")
    .select("url")
    .eq("key", "businessHeroBg")
    .single();

  // 2️⃣ حذف الصورة القديمة
  if (oldImg && oldImg.url) {
    const oldPath = oldImg.url.split("/").pop();
    await supabase.storage.from(bucket).remove([oldPath]);
  }

  // 3️⃣ رفع الصورة الجديدة
  const fileExt = file.name.split(".").pop();
  const fileName = `businessHeroBg_${Date.now()}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(fileName, file, { cacheControl: "0", upsert: false });

  if (uploadError) throw uploadError;

  // 4️⃣ الحصول على الرابط العام
  const { data: publicUrlData } = supabase.storage
    .from(bucket)
    .getPublicUrl(fileName);
  const imageUrl = publicUrlData.publicUrl;

  // 5️⃣ تحديث الجدول
  const { error: dbError } = await supabase
    .from("site_images")
    .upsert(
      { key: "businessHeroBg", url: imageUrl, updated_at: new Date() },
      { onConflict: "key" }
    );

  if (dbError) throw dbError;

  // 6️⃣ تحديث المعاينة
  const previewImg = document.getElementById("heroBgPreview");
  if (previewImg) {
    previewImg.src = imageUrl + "?cb=" + Date.now();
  }
}

async function saveAllServices() {
  try {
    const services = [];
    const serviceElements = document.querySelectorAll('[id^="serviceTitle"]');

    serviceElements.forEach((_, index) => {
      const title = document.getElementById(`serviceTitle${index}`)?.value;
      const desc = document.getElementById(`serviceDesc${index}`)?.value;
      const features = document
        .getElementById(`serviceFeatures${index}`)
        ?.value.split(",")
        .map((f) => f.trim());
      const icon = document.getElementById(`serviceIcon${index}`)?.value;

      if (title && desc) {
        services.push({
          title,
          description: desc,
          features,
          icon,
          order_index: index,
        });
      }
    });

    // حذف جميع الخدمات القديمة ثم إضافة الجديدة
    const { error: deleteError } = await supabase
      .from("site_services")
      .delete()
      .neq("id", 0); // حذف جميع السجلات

    if (deleteError) throw deleteError;

    // إضافة الخدمات الجديدة
    const { error: insertError } = await supabase
      .from("site_services")
      .insert(services);

    if (insertError) throw insertError;

    alert(`✅ تم حفظ ${services.length} خدمة بنجاح!`);
  } catch (error) {
    console.error("❌ خطأ في حفظ الخدمات:", error);
    alert("❌ حدث خطأ أثناء حفظ الخدمات");
  }
}

async function saveWhySection() {
  try {
    const title = document.getElementById("whyChooseTitle").value;
    const features = [];

    const featureElements = document.querySelectorAll('[id^="featureTitle"]');

    featureElements.forEach((_, index) => {
      const featureTitle = document.getElementById(
        `featureTitle${index}`
      )?.value;
      const featureDesc = document.getElementById(`featureDesc${index}`)?.value;
      const featureIcon = document.getElementById(`featureIcon${index}`)?.value;

      if (featureTitle && featureDesc) {
        features.push({
          title: featureTitle,
          description: featureDesc,
          icon: featureIcon,
          order_index: index,
        });
      }
    });

    // حفظ عنوان القسم
    const { error: titleError } = await supabase
      .from("site_texts")
      .upsert(
        { key: "whyChooseTitle", value: title, section: "why" },
        { onConflict: "key" }
      );

    if (titleError) throw titleError;

    // حذف المميزات القديمة ثم إضافة الجديدة
    const { error: deleteError } = await supabase
      .from("site_why_features")
      .delete()
      .neq("id", 0);

    if (deleteError) throw deleteError;

    // إضافة المميزات الجديدة
    const { error: insertError } = await supabase
      .from("site_why_features")
      .insert(features);

    if (insertError) throw insertError;

    alert("✅ تم حفظ قسم المميزات بنجاح!");
  } catch (error) {
    console.error("❌ خطأ في حفظ قسم المميزات:", error);
    alert("❌ حدث خطأ أثناء حفظ المميزات");
  }
}

async function addNewService() {
  try {
    const grid = document.getElementById("servicesGrid");
    const currentCount = document.querySelectorAll(".service-card").length;

    const newService = `
      <div class="service-card">
        <div class="service-header">
          <div class="service-icon">
            <i class="fas fa-plus"></i>
          </div>
          <h3 class="service-title">خدمة جديدة</h3>
        </div>
        <div class="form-group">
          <input type="text" class="form-control mb-2" id="serviceTitle${currentCount}" placeholder="عنوان الخدمة الجديدة">
        </div>
        <div class="form-group">
          <textarea class="form-control mb-2" id="serviceDesc${currentCount}" rows="3" placeholder="وصف الخدمة الجديدة"></textarea>
        </div>
        <div class="form-group">
          <label class="form-label">الميزات (مفصولة بفاصلة)</label>
          <input type="text" class="form-control" id="serviceFeatures${currentCount}" placeholder="ميزة 1, ميزة 2, ميزة 3">
        </div>
        <div class="form-group">
          <label class="form-label">أيقونة الخدمة</label>
          <input type="text" class="form-control" id="serviceIcon${currentCount}" value="fas fa-plus" placeholder="fas fa-building">
        </div>
        <div class="service-actions">
          <button class="btn btn-danger btn-sm" onclick="this.closest('.service-card').remove()">
            <i class="fas fa-trash"></i> حذف الخدمة
          </button>
        </div>
      </div>
    `;
    grid.innerHTML += newService;
  } catch (error) {
    console.error("❌ خطأ في إضافة خدمة جديدة:", error);
  }
}

async function removeService(index) {
  if (confirm("هل أنت متأكد من حذف هذه الخدمة؟")) {
    try {
      // حذف من الواجهة
      document
        .querySelector(`#serviceTitle${index}`)
        ?.closest(".service-card")
        ?.remove();

      // يمكنك هنا إضافة كود لحذف الخدمة من Supabase إذا أردت
      alert("✅ تم حذف الخدمة بنجاح!");
    } catch (error) {
      console.error("❌ خطأ في حذف الخدمة:", error);
    }
  }
}

async function loadSavedData() {
  try {
    console.log("🔄 جاري تحميل البيانات المحفوظة...");

    // جلب إعدادات البانر (النصوص)
    const { data: heroData, error: heroError } = await supabase
      .from("site_texts")
      .select("key, value")
      .in("key", ["businessheroTitle", "businessheroSubtitle"]);

    if (!heroError && heroData) {
      heroData.forEach((item) => {
        const el = document.getElementById(item.key);
        if (el) {
          el.value = item.value || "";
          console.log(`✅ تم تحميل: ${item.key}`);
        }
      });
    } else if (heroError) {
      console.error("❌ خطأ في جلب نصوص البانر:", heroError);
    }

    // جلب عنوان قسم المميزات
    const { data: whyTitleData, error: whyTitleError } = await supabase
      .from("site_texts")
      .select("value")
      .eq("key", "whyChooseTitle")
      .single();

    if (!whyTitleError && whyTitleData) {
      const whyTitleEl = document.getElementById("whyChooseTitle");
      if (whyTitleEl) {
        whyTitleEl.value = whyTitleData.value || "";
        console.log("✅ تم تحميل عنوان قسم المميزات");
      }
    } else if (whyTitleError && whyTitleError.code !== 'PGRST116') {
      // PGRST116 يعني لا توجد نتائج، وهذا طبيعي
      console.error("❌ خطأ في جلب عنوان المميزات:", whyTitleError);
    }

    // جلب صورة الخلفية من Supabase
    const { data: heroImage, error: imageError } = await supabase
      .from("site_images")
      .select("url")
      .eq("key", "businessHeroBg")
      .single();

    if (!imageError && heroImage && heroImage.url) {
      const heroBgPreview = document.getElementById("heroBgPreview");
      if (heroBgPreview) {
        heroBgPreview.src = heroImage.url + "?cb=" + Date.now();
        console.log("✅ تم تحميل صورة الخلفية");
      }
    } else if (imageError && imageError.code !== 'PGRST116') {
      console.error("❌ خطأ في جلب صورة الخلفية:", imageError);
    } else {
      console.log("ℹ️ لا توجد صورة خلفية محفوظة بعد");
    }

    console.log("✅ تم تحميل جميع البيانات المحفوظة بنجاح");
  } catch (error) {
    console.error("❌ خطأ في تحميل البيانات المحفوظة:", error);
  }
}

// جعل الدوال متاحة عالمياً
window.previewHeroBg = previewHeroBg;
window.saveHeroSettings = saveHeroSettings;
window.saveAllServices = saveAllServices;
window.saveWhySection = saveWhySection;
window.addNewService = addNewService;
window.removeService = removeService;
