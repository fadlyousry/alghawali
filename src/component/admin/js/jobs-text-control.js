// jobs-text-control.js
import { supabase } from './supabaseConfig.js';

const BUCKET = "site_images";

let editingJobId = null;

// تخزين مؤقت للبيانات
let cachedJobs = null;
let cachedJobsForDetails = null;
let lastFetchTime = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 دقائق

try {
  console.log("✅ تم استيراد Supabase بنجاح");
} catch (error) {
  showAlert("خطأ في الاتصال بقاعدة البيانات", "danger");
}

export async function init() {
  try {
    await loadSavedTexts();
    await loadJobs();
    initializeTabs();
    activateCurrentTab();
    console.log("✅ تم تحميل صفحة الوظائف بنجاح");
  } catch (error) {
    console.error("❌ خطأ أثناء تحميل البيانات:", error);
    showAlert("حدث خطأ أثناء تحميل البيانات", "danger");
  }
}

// دوال التخزين المؤقت
function shouldFetchFromCache() {
  return lastFetchTime && (Date.now() - lastFetchTime) < CACHE_DURATION;
}

function updateCacheTime() {
  lastFetchTime = Date.now();
}

async function loadSavedTexts() {
  if (!supabase) return;

  try {
    const { data, error } = await supabase
      .from("site_texts")
      .select("key, value")
      .eq("section", "jobs");

    if (error) throw error;

    if (data) {
      data.forEach((item) => {
        const element = document.getElementById(item.key);
        if (element) {
          element.value = item.value;
        }
      });
    }
  } catch (error) {
    showAlert("حدث خطأ في تحميل النصوص", "danger");
  }
}

function previewImg(type) {
  const fileInput = document.getElementById(type + "File");
  const file = fileInput.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function (e) {
      document.getElementById(type + "Img").src = e.target.result;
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

  try {
    const { data: oldImg } = await supabase
      .from("site_images")
      .select("url")
      .eq("key", type)
      .single();

    if (oldImg?.url) {
      const oldPath = oldImg.url.split("/").pop();
      await supabase.storage.from(BUCKET).remove([oldPath]);
    }

    const fileExt = file.name.split(".").pop();
    const fileName = `${type}_${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(fileName, file, { upsert: false });

    if (uploadError) throw uploadError;

    const { data: publicUrlData } = supabase.storage
      .from(BUCKET)
      .getPublicUrl(fileName);
    const imageUrl = publicUrlData.publicUrl;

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
    showAlert("تم رفع الصورة وتحديثها بنجاح!", "success");
  } catch (error) {
    showAlert("حدث خطأ أثناء رفع الصورة", "danger");
  }
}

async function saveTexts() {
  if (!supabase) {
    showAlert("خطأ في الاتصال بقاعدة البيانات", "danger");
    return;
  }

  try {
    const textFields = [
      "jopheroTitle", "jopheroSubtitle", "whyWorkTitle", "whyWorkDesc",
      "availableJobsTitle", "browseJobsBtn", "benefit1Title", "benefit1Desc",
      "benefit2Title", "benefit2Desc", "benefit3Title", "benefit3Desc",
      "benefit4Title", "benefit4Desc",
    ];

    const updates = textFields.map((field) => ({
      section: "jobs",
      key: field,
      value: document.getElementById(field).value,
    }));

    const { error } = await supabase
      .from("site_texts")
      .upsert(updates, { onConflict: "key" });

    if (error) throw error;

    showAlert("تم حفظ جميع النصوص بنجاح!", "success");
  } catch (error) {
    showAlert("حدث خطأ أثناء حفظ النصوص", "danger");
  }
}

async function addNewJob() {
  if (!supabase) {
    showAlert("خطأ في الاتصال بقاعدة البيانات", "danger");
    return;
  }

  if (editingJobId) {
    updateJob();
    return;
  }

  const title = document.getElementById("jobTitle").value;
  const department = document.getElementById("jobDepartment").value;
  const type = document.getElementById("jobType").value;
  const location = document.getElementById("jobLocation").value;
  const salary = document.getElementById("jobSalary").value;
  const description = document.getElementById("jobDescription").value;
  const requirements = document.getElementById("jobRequirements").value;

  if (!title || !department || !description) {
    showAlert("يرجى ملء الحقول المطلوبة!", "danger");
    return;
  }

  try {
    const jobData = {
      title: title,
      department: department,
      type: type,
      location: location,
      salary: salary,
      description: description,
      requirements: requirements.split("\n").filter((req) => req.trim()),
      status: "active",
      created_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from("jobs")
      .insert([jobData])
      .select();

    if (error) throw error;

    document.getElementById("newJobForm").reset();
    showAlert("تم إضافة الوظيفة بنجاح!", "success");
    
    // إعادة تحميل الكاش
    cachedJobs = null;
    cachedJobsForDetails = null;
    loadJobs();
  } catch (error) {
    showAlert("حدث خطأ أثناء إضافة الوظيفة", "danger");
  }
}

async function loadJobs(forceRefresh = false) {
  if (!supabase) return;

  try {
    if (!forceRefresh && shouldFetchFromCache() && cachedJobs) {
      displayJobs(cachedJobs);
      return;
    }

    const { data: customJobs, error } = await supabase
      .from("jobs")
      .select("*")
      .eq("status", "active")
      .order("created_at", { ascending: false });

    if (error) throw error;

    cachedJobs = customJobs;
    updateCacheTime();
    displayJobs(customJobs);

  } catch (error) {
    const jobsList = document.getElementById("jobsList");
    if (jobsList) {
      jobsList.innerHTML = '<div class="alert alert-danger">حدث خطأ في تحميل الوظائف</div>';
    }
  }
}

function displayJobs(customJobs) {
  const showDefault = document.getElementById("showDefaultJobs")?.checked || false;
  const jobsList = document.getElementById("jobsList");

  let html = "";

  if (showDefault) {
    const defaultJobs = getDefaultJobs();
    defaultJobs.forEach((job) => {
      html += createJobCard(job, true);
    });
  }

  if (customJobs && customJobs.length > 0) {
    customJobs.forEach((job) => {
      html += createJobCard(job, false);
    });
  }

  if (html === "") {
    jobsList.innerHTML = '<div class="alert alert-info">لا توجد وظائف للعرض</div>';
  } else {
    jobsList.innerHTML = html;
  }
}

function createJobCard(job, isDefault) {
  const departmentNames = {
    domestic: "العمالة المساعدة",
    business: "رجال الأعمال",
    cleaning: "التنظيف",
    admin: "الإدارة",
    sales: "المبيعات",
  };

  const editFunction = isDefault ? `editDefaultJob('${job.id}')` : `editJob(${job.id})`;
  const deleteFunction = isDefault ? "" : `<button class="btn btn-danger btn-sm" onclick="deleteJob(${job.id})"><i class="fas fa-trash"></i> حذف</button>`;

  return `
    <div class="job-card ${isDefault ? "border-info" : ""}" data-department="${job.department}">
      <div class="job-header">
        <div class="job-title">${job.title} ${isDefault ? '<span class="badge bg-info">أساسي</span>' : ""}</div>
        <div class="job-department">${departmentNames[job.department] || job.department}</div>
      </div>
      <div class="job-details">
        <p><strong>النوع:</strong> ${job.type}</p>
        <p><strong>الموقع:</strong> ${job.location}</p>
        <p><strong>الراتب:</strong> ${job.salary}</p>
        ${!isDefault && job.created_at ? `<p><strong>تاريخ الإضافة:</strong> ${new Date(job.created_at).toLocaleDateString("ar-SA")}</p>` : ""}
        <p><strong>الوصف:</strong> ${job.description}</p>
        ${job.requirements && job.requirements.length > 0 ? `
          <p><strong>المتطلبات:</strong></p>
          <ul>${job.requirements.map((req) => `<li>${req}</li>`).join("")}</ul>
        ` : ""}
      </div>
      <div class="text-end">
        <button class="btn btn-warning btn-sm me-2" onclick="${editFunction}"><i class="fas fa-edit"></i> تعديل</button>
        ${deleteFunction}
      </div>
    </div>
  `;
}

function getDefaultJobs() {
  return [
    {
      id: "default-1",
      title: "مندوب مبيعات",
      department: "sales",
      type: "دوام كامل",
      location: "دبي",
      salary: "4000-6000 درهم",
      description: "نبحث عن مندوب مبيعات متحمس للانضمام إلى فريقنا لتطوير قاعدة العملاء وتحقيق أهداف المبيعات.",
      requirements: ["خبرة سنتين في المبيعات", "مهارات تواصل ممتازة", "إجادة اللغة العربية والإنجليزية"],
    },
    {
      id: "default-2",
      title: "مشرف خدمات منزلية",
      department: "domestic",
      type: "دوام كامل",
      location: "أبوظبي",
      salary: "5000-7000 درهم",
      description: "مطلوب مشرف خدمات منزلية لإدارة فريق العمالة المساعدة وضمان جودة الخدمة.",
      requirements: ["خبرة 3 سنوات في الإشراف", "مهارات قيادية", "معرفة بمعايير الجودة"],
    },
  ];
}

function editDefaultJob(jobId) {
  const defaultJobs = getDefaultJobs();
  const job = defaultJobs.find((j) => j.id === jobId);
  if (job) {
    document.getElementById("jobTitle").value = job.title;
    document.getElementById("jobDepartment").value = job.department;
    document.getElementById("jobType").value = job.type;
    document.getElementById("jobLocation").value = job.location;
    document.getElementById("jobSalary").value = job.salary;
    document.getElementById("jobDescription").value = job.description;
    document.getElementById("jobRequirements").value = job.requirements.join("\n");
    document.getElementById("jobs-tab").click();
    showAlert("تم تحميل بيانات الوظيفة الأساسية - يمكنك تعديلها وإضافتها كوظيفة جديدة", "info");
  }
}

function toggleDefaultJobs() {
  loadJobs();
}

function filterJobs() {
  const filter = document.getElementById("filterDepartment").value;
  const jobCards = document.querySelectorAll(".job-card");
  jobCards.forEach((card) => {
    card.style.display = !filter || card.dataset.department === filter || filter === "default" ? "block" : "none";
  });
}

async function deleteJob(jobId) {
  if (confirm("هل أنت متأكد من حذف هذه الوظيفة؟")) {
    try {
      const { error } = await supabase
        .from("jobs")
        .update({ status: "inactive" })
        .eq("id", jobId);
      if (error) throw error;
      showAlert("تم حذف الوظيفة بنجاح!", "success");
      
      // إعادة تحميل الكاش
      cachedJobs = null;
      cachedJobsForDetails = null;
      loadJobs(true);
    } catch (error) {
      showAlert("حدث خطأ أثناء حذف الوظيفة", "danger");
    }
  }
}

async function editJob(jobId) {
  try {
    const { data, error } = await supabase
      .from("jobs")
      .select("*")
      .eq("id", jobId)
      .single();
    if (error) throw error;
    if (data) {
      editingJobId = jobId;
      document.getElementById("jobTitle").value = data.title;
      document.getElementById("jobDepartment").value = data.department;
      document.getElementById("jobType").value = data.type;
      document.getElementById("jobLocation").value = data.location;
      document.getElementById("jobSalary").value = data.salary;
      document.getElementById("jobDescription").value = data.description;
      document.getElementById("jobRequirements").value = Array.isArray(data.requirements) ? data.requirements.join("\n") : "";

      const addBtn = document.querySelector('#jobs button[onclick="addNewJob()"]');
      addBtn.innerHTML = '<i class="fas fa-save"></i> حفظ التعديلات';
      addBtn.setAttribute("onclick", "updateJob()");

      if (!document.getElementById("cancelEditBtn")) {
        const cancelBtn = document.createElement("button");
        cancelBtn.id = "cancelEditBtn";
        cancelBtn.className = "btn btn-secondary btn-lg me-3";
        cancelBtn.innerHTML = '<i class="fas fa-times"></i> إلغاء التعديل';
        cancelBtn.onclick = cancelEdit;
        addBtn.parentNode.insertBefore(cancelBtn, addBtn);
      }

      document.getElementById("jobs-tab").click();
      showAlert("تم تحميل بيانات الوظيفة للتعديل", "info");
    }
  } catch (error) {
    showAlert("حدث خطأ أثناء تحميل الوظيفة", "danger");
  }
}

async function updateJob() {
  const title = document.getElementById("jobTitle").value;
  const department = document.getElementById("jobDepartment").value;
  const type = document.getElementById("jobType").value;
  const location = document.getElementById("jobLocation").value;
  const salary = document.getElementById("jobSalary").value;
  const description = document.getElementById("jobDescription").value;
  const requirements = document.getElementById("jobRequirements").value;

  if (!title || !department || !description) {
    showAlert("يرجى ملء الحقول المطلوبة!", "danger");
    return;
  }

  try {
    const updateData = {
      title: title,
      department: department,
      type: type,
      location: location,
      salary: salary,
      description: description,
      requirements: requirements.split("\n").filter((req) => req.trim()),
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from("jobs")
      .update(updateData)
      .eq("id", editingJobId);
    if (error) throw error;

    cancelEdit();
    showAlert("تم تحديث الوظيفة بنجاح!", "success");
    
    // إعادة تحميل الكاش
    cachedJobs = null;
    cachedJobsForDetails = null;
    loadJobs(true);
  } catch (error) {
    showAlert("حدث خطأ أثناء تحديث الوظيفة", "danger");
  }
}

function cancelEdit() {
  editingJobId = null;
  document.getElementById("newJobForm").reset();

  const addBtn = document.querySelector("#jobs button");
  addBtn.innerHTML = '<i class="fas fa-plus"></i> إضافة الوظيفة';
  addBtn.setAttribute("onclick", "addNewJob()");

  const cancelBtn = document.getElementById("cancelEditBtn");
  if (cancelBtn) cancelBtn.remove();
}

// === دوال مساعدة ===
function getDepartmentName(departmentKey) {
  const departmentNames = {
    domestic: "العمالة المساعدة",
    business: "رجال الأعمال",
    cleaning: "التنظيف",
    admin: "الإدارة",
    sales: "المبيعات",
  };
  return departmentNames[departmentKey] || departmentKey;
}

function showAlert(message, type) {
  const alertClass = type === "success" ? "alert-success" : type === "error" ? "alert-danger" : "alert-info";

  const alertDiv = document.createElement("div");
  alertDiv.className = `alert ${alertClass} alert-dismissible fade show`;
  alertDiv.innerHTML = `${message}<button type="button" class="btn-close" data-bs-dismiss="alert"></button>`;

  const container = document.querySelector(".control-container");
  if (container) {
    container.insertBefore(alertDiv, container.firstChild);
  }

  setTimeout(() => {
    if (alertDiv.parentNode) {
      alertDiv.remove();
    }
  }, 5000);
}

function previewJobDetails() {
  const jobId = document.getElementById("selectedJob").value;

  if (!jobId) {
    showAlert("يرجى اختيار وظيفة أولاً", "error");
    return;
  }

  const responsibilities = document.getElementById("jobResponsibilities").value.split("\n").filter((line) => line.trim() !== "");
  const benefits = document.getElementById("jobBenefits").value.split("\n").filter((line) => line.trim() !== "");

  const previewWindow = window.open("", "_blank", "width=800,height=600");
  previewWindow.document.write(`
    <!DOCTYPE html>
    <html dir="rtl" lang="ar">
    <head>
      <meta charset="UTF-8">
      <title>معاينة تفاصيل الوظيفة</title>
      <style>
        body { font-family: 'Cairo', sans-serif; padding: 20px; background: #f8f9fa; }
        .preview-container { max-width: 800px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .detail-section { margin-bottom: 25px; padding-bottom: 20px; border-bottom: 1px solid #eee; }
        .detail-section h4 { color: #002b5b; margin-bottom: 15px; border-right: 4px solid #c5a14e; padding-right: 10px; }
        .detail-list { padding-right: 20px; }
        .detail-list li { margin-bottom: 8px; line-height: 1.6; }
        .no-data { color: #6c757d; font-style: italic; }
      </style>
    </head>
    <body>
      <div class="preview-container">
        <h2 style="color: #002b5b; text-align: center; margin-bottom: 30px;">معاينة تفاصيل الوظيفة</h2>
        <div class="detail-section">
          <h4>📋 المسؤوليات</h4>
          ${responsibilities.length > 0 ? `<ul class="detail-list">${responsibilities.map((resp) => `<li>${resp}</li>`).join("")}</ul>` : '<p class="no-data">لا توجد مسؤوليات مضافة</p>'}
        </div>
        <div class="detail-section">
          <h4>🎁 المزايا</h4>
          ${benefits.length > 0 ? `<ul class="detail-list">${benefits.map((benefit) => `<li>${benefit}</li>`).join("")}</ul>` : '<p class="no-data">لا توجد مزايا مضافة</p>'}
        </div>
        <div class="detail-section">
          <h4>📝 خطوات التقديم</h4>
          ${document.getElementById("jobApplicationProcess").value ? `<p>${document.getElementById("jobApplicationProcess").value}</p>` : '<p class="no-data">لم يتم إضافة خطوات التقديم</p>'}
        </div>
        <div class="detail-section">
          <h4>🏢 بيئة العمل</h4>
          ${document.getElementById("jobWorkEnvironment").value ? `<p>${document.getElementById("jobWorkEnvironment").value}</p>` : '<p class="no-data">لم يتم إضافة وصف لبيئة العمل</p>'}
        </div>
        <div class="detail-section">
          <h4>📈 مسار التطور الوظيفي</h4>
          ${document.getElementById("jobCareerGrowth").value ? `<p>${document.getElementById("jobCareerGrowth").value}</p>` : '<p class="no-data">لم يتم إضافة مسار التطور</p>'}
        </div>
        <div class="detail-section">
          <h4>💼 ثقافة الشركة</h4>
          ${document.getElementById("jobCompanyCulture").value ? `<p>${document.getElementById("jobCompanyCulture").value}</p>` : '<p class="no-data">لم يتم إضافة وصف لثقافة الشركة</p>'}
        </div>
      </div>
    </body>
    </html>
  `);
  previewWindow.document.close();
}

function addActionButtons() {
  const formActions = document.querySelector("#jobDetailsForm .text-center");
  if (formActions && !document.getElementById("previewBtn")) {
    const actionButtons = `
      <div class="mt-3 text-center">
        <button class="btn btn-info me-2 col-4" onclick="previewJobDetails()" id="previewBtn">
          <i class="fas fa-eye"></i> معاينة
        </button>
        <button class="btn btn-danger col-4" onclick="deleteJobDetails()" id="deleteBtn">
          <i class="fas fa-trash"></i> حذف التفاصيل
        </button>
      </div>
    `;
    formActions.insertAdjacentHTML("afterend", actionButtons);
  }
}

// === دوال تفاصيل الوظائف ===
async function loadJobsForDetails(forceRefresh = false) {
  if (!supabase) {
    showAlert("خطأ في الاتصال بقاعدة البيانات", "error");
    return;
  }

  try {
    if (!forceRefresh && shouldFetchFromCache() && cachedJobsForDetails) {
      displayJobsForDetails(cachedJobsForDetails);
      return;
    }

    const { data: jobs, error } = await supabase
      .from("jobs")
      .select("id, title, department, created_at")
      .eq("status", "active")
      .order("created_at", { ascending: false });

    if (error) throw error;

    cachedJobsForDetails = jobs;
    updateCacheTime();
    displayJobsForDetails(jobs);

  } catch (error) {
    showAlert("حدث خطأ في تحميل الوظائف", "error");
  }
}

function displayJobsForDetails(jobs) {
  const selectElement = document.getElementById("selectedJob");
  const noJobsMessage = document.getElementById("noJobsMessage");
  const detailsForm = document.getElementById("jobDetailsForm");

  if (!selectElement) return;

  selectElement.innerHTML = '<option value="">اختر الوظيفة</option>';

  if (jobs && jobs.length > 0) {
    if (noJobsMessage) noJobsMessage.style.display = "none";

    jobs.forEach((job) => {
      const option = document.createElement("option");
      option.value = job.id;
      option.textContent = `${job.title} (${getDepartmentName(job.department)})`;
      option.setAttribute("data-department", job.department);
      selectElement.appendChild(option);
    });

  } else {
    if (noJobsMessage) noJobsMessage.style.display = "block";
    if (detailsForm) detailsForm.style.display = "none";
    showAlert("لا توجد وظائف نشطة حالياً", "info");
  }
}

async function loadJobDetails() {
  const jobId = document.getElementById("selectedJob").value;
  const statusElement = document.getElementById("detailsStatus");
  const detailsForm = document.getElementById("jobDetailsForm");

  if (!jobId) {
    if (statusElement) statusElement.innerHTML = '<span class="badge bg-secondary">لم يتم اختيار وظيفة</span>';
    if (detailsForm) detailsForm.style.display = "none";
    return;
  }

  try {
    const { data: jobDetails, error } = await supabase
      .from("job_details")
      .select("*")
      .eq("job_id", jobId)
      .single();

    if (error && error.code !== "PGRST116") {
      throw error;
    }

    document.getElementById("jobResponsibilities").value = jobDetails?.responsibilities?.join("\n") || "";
    document.getElementById("jobBenefits").value = jobDetails?.benefits?.join("\n") || "";
    document.getElementById("jobApplicationProcess").value = jobDetails?.application_process || "";
    document.getElementById("jobWorkEnvironment").value = jobDetails?.work_environment || "";
    document.getElementById("jobCareerGrowth").value = jobDetails?.career_growth || "";
    document.getElementById("jobCompanyCulture").value = jobDetails?.company_culture || "";

    if (statusElement) {
      if (jobDetails) {
        statusElement.innerHTML = '<span class="badge bg-success">تم حفظ التفاصيل مسبقاً</span>';
      } else {
        statusElement.innerHTML = '<span class="badge bg-warning">لا توجد تفاصيل محفوظة</span>';
      }
    }

    if (detailsForm) detailsForm.style.display = "block";
    setTimeout(addActionButtons, 100);

  } catch (error) {
    if (statusElement) statusElement.innerHTML = '<span class="badge bg-danger">خطأ في التحميل</span>';
    showAlert("حدث خطأ في تحميل تفاصيل الوظيفة", "error");
  }
}

async function saveJobDetails() {
  const jobId = document.getElementById("selectedJob").value;

  if (!jobId) {
    showAlert("يرجى اختيار وظيفة أولاً", "error");
    return;
  }

  const submitBtn = document.querySelector('#jobDetailsForm .btn-success');
  const originalText = submitBtn.innerHTML;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الحفظ...';
  submitBtn.disabled = true;

  try {
    const responsibilities = document.getElementById("jobResponsibilities").value.split("\n").filter((line) => line.trim() !== "");
    const benefits = document.getElementById("jobBenefits").value.split("\n").filter((line) => line.trim() !== "");

    const jobDetailsData = {
      job_id: jobId,
      responsibilities: responsibilities.length > 0 ? responsibilities : null,
      benefits: benefits.length > 0 ? benefits : null,
      application_process: document.getElementById("jobApplicationProcess").value.trim() || null,
      work_environment: document.getElementById("jobWorkEnvironment").value.trim() || null,
      career_growth: document.getElementById("jobCareerGrowth").value.trim() || null,
      company_culture: document.getElementById("jobCompanyCulture").value.trim() || null,
      updated_at: new Date().toISOString(),
    };

    const { data: existingDetails } = await supabase
      .from("job_details")
      .select("id")
      .eq("job_id", jobId)
      .single();

    let result;
    if (existingDetails) {
      result = await supabase
        .from("job_details")
        .update(jobDetailsData)
        .eq("job_id", jobId);
    } else {
      result = await supabase
        .from("job_details")
        .insert([jobDetailsData]);
    }

    if (result.error) throw result.error;

    showAlert("تم حفظ التفاصيل بنجاح!", "success");

    const statusElement = document.getElementById("detailsStatus");
    if (statusElement) {
      statusElement.innerHTML = '<span class="badge bg-success">تم تحديث التفاصيل</span>';
    }

  } catch (error) {
    showAlert("حدث خطأ في حفظ التفاصيل", "error");
  } finally {
    submitBtn.innerHTML = originalText;
    submitBtn.disabled = false;
  }
}

function resetJobDetailsForm() {
  if (confirm("هل تريد إعادة تعيين جميع الحقول؟ سيتم مسح جميع البيانات غير المحفوظة.")) {
    document.getElementById("jobResponsibilities").value = "";
    document.getElementById("jobBenefits").value = "";
    document.getElementById("jobApplicationProcess").value = "";
    document.getElementById("jobWorkEnvironment").value = "";
    document.getElementById("jobCareerGrowth").value = "";
    document.getElementById("jobCompanyCulture").value = "";
    showAlert("تم إعادة تعيين النموذج", "info");
  }
}

async function deleteJobDetails() {
  const jobId = document.getElementById("selectedJob").value;

  if (!jobId) {
    showAlert("يرجى اختيار وظيفة أولاً", "error");
    return;
  }

  if (!confirm("هل أنت متأكد من حذف تفاصيل هذه الوظيفة؟ لا يمكن التراجع عن هذا الإجراء.")) {
    return;
  }

  try {
    const { error } = await supabase
      .from("job_details")
      .delete()
      .eq("job_id", jobId);

    if (error) throw error;

    showAlert("تم حذف تفاصيل الوظيفة بنجاح", "success");
    resetJobDetailsForm();

    const statusElement = document.getElementById("detailsStatus");
    if (statusElement) {
      statusElement.innerHTML = '<span class="badge bg-secondary">لا توجد تفاصيل</span>';
    }
  } catch (error) {
    showAlert("حدث خطأ في حذف التفاصيل", "error");
  }
}

// تعريف الدوال في النطاق العام
window.addNewJob = addNewJob;
window.loadJobs = loadJobs;
window.editJob = editJob;
window.deleteJob = deleteJob;
window.cancelEdit = cancelEdit;
window.updateJob = updateJob;
window.editDefaultJob = editDefaultJob;
window.toggleDefaultJobs = toggleDefaultJobs;
window.filterJobs = filterJobs;
window.saveTexts = saveTexts;
window.saveImg = saveImg;
window.loadJobDetails = loadJobDetails;
window.saveJobDetails = saveJobDetails;
window.resetJobDetailsForm = resetJobDetailsForm;
window.deleteJobDetails = deleteJobDetails;
window.previewJobDetails = previewJobDetails;
window.loadJobsForDetails = loadJobsForDetails;
window.getDepartmentName = getDepartmentName;

// تهيئة الأحداث
function initializeTabs() {
  const jobDetailsTab = document.getElementById("jobDetails-tab");
  const manageTab = document.getElementById("manage-tab");

  if (jobDetailsTab) {
    jobDetailsTab.addEventListener("click", function () {
      setTimeout(() => {
        loadJobsForDetails();
      }, 300);
    });
  }

  if (manageTab) {
    manageTab.addEventListener("click", function () {
      setTimeout(() => {
        loadJobs();
      }, 300);
    });
  }
}

function activateCurrentTab() {
  const activePane = document.querySelector(".tab-pane.active");
  if (!activePane) return;

  setTimeout(() => {
    switch (activePane.id) {
      case "jobDetails":
        loadJobsForDetails();
        break;
      case "manage":
        loadJobs();
        break;
      case "texts":
        loadSavedTexts();
        break;
    }
  }, 500);
}