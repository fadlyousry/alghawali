import React, { useState, useEffect, useMemo } from "react";
import "../App.css";

// Hooks
import { useWorkers } from "./hooks/useWorkers";
import { useServices } from "./hooks/useServices";
import { useApplications } from "./hooks/useApplications";
import { useUsers } from "./hooks/useUsers";

// Components
import { Sidebar } from "./components/Sidebar";
import { Header } from "./components/Header";
import { Statistics } from "./components/Statistics";
import { Workers } from "./components/Workers";
import { Services } from "./components/Services";
import { Applications } from "./components/Applications";
import { ServiceCharts } from "./components/ServiceCharts";

// Modals
import { RequestModal } from "./Modals/RequestModal";
import { ApplicationModal } from "./Modals/ApplicationModal";
import { WorkerModalAdd } from "./Modals/WorkerModalAdd";
import { WorkerModalEdit } from "./Modals/WorkerModalEdit";
import { ConfirmDeleteModal } from "./Modals/ConfirmDeleteModal";

// Helper translations
const translations = {
  home: { ar: "الرئيسية", en: "Home" },
  workers: { ar: "إدارة العاملات", en: "Workers" },
  services: { ar: "طلبات الخدمات", en: "Services" },
  applications: { ar: "طلبات التوظيف", en: "Applications" },
  settings: { ar: "الإعدادات", en: "Settings" },
  addWorker: { ar: "إضافة عاملة", en: "Add Worker" },
  showDetails: { ar: "عرض التفاصيل", en: "Details" },
  assign: { ar: "تعيين", en: "Assign" },
  filter: { ar: "فلتر", en: "Filter" },
};

export default function Dashboard() {
  // Language
  const [lang, setLang] = useState("ar");
  const rtl = lang === "ar";
  const t = (en, ar) => (lang === "ar" ? ar : en);
  const tr = (key) => (translations[key] ? translations[key][lang] : key);

  // Dark Mode
  const [darkMode, setDarkMode] = useState(false);

  // UI Navigation
  const [activeSection, setActiveSection] = useState("home");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");





  const [filterStatus, setFilterStatus] = useState("");

  // Custom hooks for data management
  const {
    workers,
    loading: workersLoading,
    fetchWorkers,
    addWorker,
    updateWorker,
    deleteWorker,
  } = useWorkers();
  const {
    serviceRequests,
    loading: servicesLoading,
    fetchServiceRequests,
    updateServiceRequestStatus,
    assignWorkerToRequest,
  } = useServices();
  const {
    jobApplications,
    loading: appsLoading,
    fetchJobApplications,
    acceptJobApplication,
    rejectJobApplication,
  } = useApplications();

  // Notifications
  const [notifications, setNotifications] = useState([]);

  // Users (settings)
  const {
    users,
    loading: usersLoading,
    fetchUsers,
    addUser,
    updateUser,
    deleteUser,
  } = useUsers();

  const [showAddUser, setShowAddUser] = useState(false);
  const [showEditUser, setShowEditUser] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userForm, setUserForm] = useState({ email: "", password: "", is_admin: false });

  // Services page state: filters
  const [serviceFilterStatus, setServiceFilterStatus] = useState("");
  const [serviceFilterType, setServiceFilterType] = useState("");
  const [serviceFilterDateRange, setServiceFilterDateRange] = useState("all");

  // Applications page state: filters
  const [applicationsFilterStatus, setApplicationsFilterStatus] = useState("");

  // Pagination for services
  const itemsPerPage = 9;
  const [servicesPage, setServicesPage] = useState(1);

  // Modals + forms
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [currentRequest, setCurrentRequest] = useState(null);
  const [showAddWorker, setShowAddWorker] = useState(false);
  const [showEditWorker, setShowEditWorker] = useState(false);
  const [editingWorker, setEditingWorker] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [workerToDelete, setWorkerToDelete] = useState(null);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [currentApplication, setCurrentApplication] = useState(null);

  // Worker form states
  const [addWorkerForm, setAddWorkerForm] = useState({
    name: "",
    nationality: "",
    age: "",
    specialty: "",
    experience: "",
    salary: "",
    phone: "",
    email: "",
    rating: "",
  });
  const [editWorkerForm, setEditWorkerForm] = useState({ ...addWorkerForm });

  // Initialize data
  useEffect(() => {
    fetchWorkers();
    fetchServiceRequests();
    fetchJobApplications();
    fetchUsers();
    console.log("Dashboard mounted, fetching data...");
  }, [fetchWorkers, fetchServiceRequests, fetchJobApplications, fetchUsers]);

  // --- Notifications Logic ---
  useEffect(() => {
    // جلب الإشعارات المحذوفة من localStorage
    const deletedNotifications = JSON.parse(
      localStorage.getItem("deletedNotifications") || "[]"
    );

    // إشعارات طلبات الخدمات الجديدة
    const newServiceRequests = serviceRequests
      .filter(
        (r) => !notifications.find((n) => n.type === "service" && n.id === r.id)
      )
      .filter((r) => !deletedNotifications.includes(`service-${r.id}`));

    newServiceRequests.forEach((r) => {
      setNotifications((prev) => [
        ...prev,
        {
          id: r.id,
          type: "service",
          message: `طلب خدمة جديد من ${r.client_name}`,
        },
      ]);
    });

    // إشعارات طلبات التوظيف الجديدة
    const newApps = jobApplications
      .filter(
        (app) =>
          !notifications.find(
            (n) => n.type === "application" && n.id === app.id
          )
      )
      .filter((app) => !deletedNotifications.includes(`application-${app.id}`));

    newApps.forEach((app) => {
      setNotifications((prev) => [
        ...prev,
        {
          id: app.id,
          type: "application",
          message: `طلب توظيف جديد من ${app.applicant_name}`,
        },
      ]);
    });
  }, [serviceRequests, jobApplications]);

  const handleDeleteNotification = (n) => {
    setNotifications((prev) =>
      prev.filter((item) => item.id !== n.id || item.type !== n.type)
    );
    // تخزين المحذوفات في localStorage
    const deletedNotifications = JSON.parse(
      localStorage.getItem("deletedNotifications") || "[]"
    );
    localStorage.setItem(
      "deletedNotifications",
      JSON.stringify([...deletedNotifications, `${n.type}-${n.id}`])
    );
  };

  // Filter by date range
  const filterByDateRange = (dateStr, range) => {
    if (!dateStr) return false;
    const created = new Date(dateStr);
    const now = new Date();
    if (range === "today") return created.toDateString() === now.toDateString();
    if (range === "week") {
      const weekAgo = new Date();
      weekAgo.setDate(now.getDate() - 7);
      return created >= weekAgo;
    }
    if (range === "month") {
      const monthAgo = new Date();
      monthAgo.setMonth(now.getMonth() - 1);
      return created >= monthAgo;
    }
    return true;
  };

  // Filtered services with pagination logic
  const filteredServiceRequests = useMemo(() => {
    let arr = serviceRequests.filter((r) => {
      if (serviceFilterStatus && r.status !== serviceFilterStatus) return false;
      if (serviceFilterType && r.source_table !== serviceFilterType)
        return false;
      if (
        serviceFilterDateRange !== "all" &&
        !filterByDateRange(r.created_at, serviceFilterDateRange)
      )
        return false;
      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        return (
          (r.client_name && r.client_name.toLowerCase().includes(q)) ||
          (r.client_phone && r.client_phone.toLowerCase().includes(q)) ||
          (r.service_type && r.service_type.toLowerCase().includes(q))
        );
      }
      return true;
    });

    arr.sort((a, b) => {
      const da = a.created_at ? new Date(a.created_at).getTime() : 0;
      const db = b.created_at ? new Date(b.created_at).getTime() : 0;
      return db - da;
    });

    const totalPages = Math.max(1, Math.ceil(arr.length / itemsPerPage));
    if (servicesPage > totalPages) setServicesPage(1);

    return arr;
  }, [
    serviceRequests,
    serviceFilterStatus,
    serviceFilterType,
    serviceFilterDateRange,
    searchTerm,
    servicesPage,
  ]);

  // Pagination slice
  const servicesTotal = filteredServiceRequests.length;
  const servicesTotalPages = Math.max(
    1,
    Math.ceil(servicesTotal / itemsPerPage)
  );
  const servicesStartIndex = (servicesPage - 1) * itemsPerPage;
  const servicesEndIndex = servicesStartIndex + itemsPerPage;
  const servicesPageItems = filteredServiceRequests.slice(
    servicesStartIndex,
    servicesEndIndex
  );

  // }, [workers, searchTerm]);
  // Helper to normalize status values (handle both English and Arabic)
  const normalizeStatus = (status) => {
    const statusMap = {
      "قيد الانتظار": "قيد الانتظار",
      "pending": "قيد الانتظار",
      "مقبول": "مقبول",
      "accepted": "مقبول",
      "مرفوض": "مرفوض",
      "rejected": "مرفوض",
    };
    return statusMap[status] || status;
  };

  // Filter applications by status
  const filteredApplications = useMemo(() => {
    if (!applicationsFilterStatus) return jobApplications;
    return jobApplications.filter((app) => normalizeStatus(app.status) === applicationsFilterStatus);
  }, [jobApplications, applicationsFilterStatus]);

  // Worker CRUD functions
  const handleAddWorker = async (e) => {
    e?.preventDefault();
    try {
      await addWorker(addWorkerForm);
      setShowAddWorker(false);
      setAddWorkerForm({
        name: "",
        nationality: "",
        age: "",
        specialty: "",
        experience: "",
        salary: "",
        phone: "",
        email: "",
        rating: "",
      });
      alert(t("Worker added successfully", "تمت إضافة العاملة بنجاح"));
    } catch (err) {
      alert(t("Failed to add", "فشل إضافة العاملة"));
    }
  };

  const handleOpenEditWorker = (w) => {
    setEditingWorker(w);
    setEditWorkerForm({
      name: w.name || "",
      nationality: w.nationality || "",
      age: w.age || "",
      specialty: w.specialty || "",
      experience: w.experience || "",
      salary: w.salary || "",
      phone: w.phone || "",
      email: w.email || "",
      rating: w.rating || "",
      status: w.status || "متاحة",
    });
    setShowEditWorker(true);
  };

  const handleSaveEditWorker = async (e) => {
    e?.preventDefault();
    try {
      await updateWorker(editingWorker.id, editWorkerForm);
      setShowEditWorker(false);
      setEditingWorker(null);
      alert(t("Worker updated successfully", "تم تحديث العاملة بنجاح"));
    } catch (err) {
      alert(t("Failed update", "فشل تحديث العاملة"));
    }
  };

  const handleConfirmDeleteWorker = (w) => {
    setWorkerToDelete(w);
    setShowDeleteConfirm(true);
  };

  const handleDeleteWorker = async () => {
    try {
      await deleteWorker(workerToDelete.id);
      setShowDeleteConfirm(false);
      setWorkerToDelete(null);
      alert(t("Worker deleted successfully", "تم حذف العاملة بنجاح"));
    } catch (err) {
      alert(t("Failed delete", "فشل حذف العاملة"));
    }
  };

  const handleAcceptApplication = async (app) => {
    try {
      await acceptJobApplication(app, fetchWorkers);
      setShowApplicationModal(false);
      alert(t("Accepted and added", "تم قبول المتقدم وتم إضافته كعاملة"));
    } catch (err) {
      alert(t("Failed accept", "فشل في قبول الطلب"));
    }
  };

  const handleRejectApplication = async (app) => {
    try {
      await rejectJobApplication(app);
      setShowApplicationModal(false);
      alert(t("Rejected", "تم الرفض"));
    } catch (err) {
      alert(t("Failed reject", "فشل رفض الطلب"));
    }
  };

  const handleUpdateServiceStatus = async (table, id, newStatus) => {
    try {
      // احصل على الطلب الحالي
      const request = serviceRequests.find(
        (r) => r.source_table === table && r.id === id
      );
      
      await updateServiceRequestStatus(table, id, newStatus);
      
      // إذا كانت الحالة الجديدة "completed" وكانت هناك عاملة معيّنة
      if (newStatus === "completed" && request) {
        const detailsField = request._details_field;
        try {
          const val = request[detailsField];
          if (val) {
            const parsed = typeof val === "string" ? JSON.parse(val) : val;
            const assignedWorker = parsed && parsed._assigned_worker;
            
            if (assignedWorker) {
              // تحديث حالة العاملة من محجوزة إلى متاحة
              const workerToUpdate = workers.find(w => w.id === assignedWorker.id);
              if (workerToUpdate) {
                await updateWorker(workerToUpdate.id, { 
                  ...workerToUpdate, 
                  status: "متاحة" 
                });
              }
            }
          }
        } catch (e) {
          console.error("Error processing assigned worker:", e);
        }
      }
      
      if (
        currentRequest &&
        currentRequest.source_table === table &&
        currentRequest.id === id
      ) {
        setCurrentRequest({ ...currentRequest, status: newStatus });
      }
      alert(t("Status updated", "تم تحديث الحالة"));
    } catch (err) {
      console.error(err);
      alert(t("Failed update status", "فشل تحديث حالة الطلب"));
    }
  };

  const handleAssignWorkerToRequest = async (table, id, worker, oldWorker) => {
    try {
      // إذا كانت هناك عاملة قديمة معينة، حررها أولاً (تحديث حالتها إلى متاحة)
      if (oldWorker && oldWorker.id !== worker.id) {
        await updateWorker(oldWorker.id, { ...oldWorker, status: "متاحة" });
      }
      
      await assignWorkerToRequest(table, id, worker);
      // تحديث حالة العاملة الجديدة من متاحة إلى محجوزة
      await updateWorker(worker.id, { ...worker, status: "محجوزة" });
      alert(t("Assigned", "تم تعيين العاملة للطلب"));
    } catch (err) {
      alert(t("Failed assign", "فشل تعيين العاملة"));
    }
  };

  // Assign worker and mark as in progress
  const handleAssignWorkerToService = async (service, worker) => {
    try {
      // تعيين العاملة
      await assignWorkerToRequest(service.source_table, service.id, worker);
      
      // تغيير حالة الطلب إلى في التنفيذ
      await updateServiceRequestStatus(service.source_table, service.id, "in_progress");
      
      // تحديث حالة العاملة من متاحة إلى محجوزة
      await updateWorker(worker.id, { ...worker, status: "محجوزة" });
      
      alert(t("Worker assigned and status updated", "تم تعيين العاملة وتحديث الحالة"));
    } catch (err) {
      console.error(err);
      alert(t("Failed to assign worker", "فشل تعيين العاملة"));
    }
  };

  // Open modals
  const handleOpenRequestModal = (r) => {
    setCurrentRequest(r);
    setShowRequestModal(true);
  };

  const handleOpenApplicationModal = (app) => {
    setCurrentApplication(app);
    setShowApplicationModal(true);
  };

  // Status color helper
  const getStatusColor = (status) => {
    const colors = {
      // Worker statuses
      متاحة: "bg-green-100 text-green-800",
      محجوزة: "bg-red-100 text-red-800",
      // Service request statuses
      pending: "bg-yellow-100 text-yellow-800",
      in_progress: "bg-blue-100 text-blue-800",
      completed: "bg-green-100 text-green-800",
      // Job application statuses (Arabic)
      "قيد الانتظار": "bg-yellow-100 text-yellow-800",
      مقبول: "bg-green-100 text-green-800",
      مرفوض: "bg-red-100 text-red-800",
      // Job application statuses (English fallback)
      pending_app: "bg-yellow-100 text-yellow-800",
      accepted: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  // Menu items
  const MenuItems = [
    { id: "home", label: t("Home", "الرئيسية") },
    { id: "workers", label: t("Workers", "إدارة العاملات") },
    { id: "services", label: t("Services", "طلبات الخدمات") },
    { id: "applications", label: t("Applications", "طلبات التوظيف") },
    { id: "settings", label: t("Settings", "الإعدادات") },
  ];

  // Main margin
  const mainMarginClass = () => {
    if (sidebarOpen) {
      if (rtl) return "md:mr-72";
      return "md:ml-72";
    } else {
      if (rtl) return "md:mr-20";
      return "md:ml-20";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex" dir={rtl ? "rtl" : "ltr"}>
      {/* Sidebar */}
      <Sidebar
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        mobileSidebarOpen={mobileSidebarOpen}
        setMobileSidebarOpen={setMobileSidebarOpen}
        lang={lang}
        setLang={setLang}
        rtl={rtl}
        t={t}
        MenuItems={MenuItems}
      />

      {/* Main Content */}
      <main
        className={`flex-1 transition-all duration-300 ${mainMarginClass()}`}
      >
        {/* Header */}
        <Header
          activeSection={activeSection}
          lang={lang}
          setLang={setLang}
          setMobileSidebarOpen={setMobileSidebarOpen}
          showAddWorkerBtn={activeSection === "workers"}
          onAddWorker={() => setShowAddWorker(true)}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          t={t}
          tr={tr}
        />

        {/* Content */}
        <div className="p-4 md:p-6">
          {/* HOME */}
          {activeSection === "home" && (
            <>
              <Statistics
                workers={workers}
                serviceRequests={serviceRequests}
                jobApplications={jobApplications}
                t={t}
              />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div
                  className="
          bg-white rounded-2xl p-4 sm:p-5 shadow-md 
          border border-gray-200 
          transition-all duration-300 
          transform hover:-translate-y-1 hover:shadow-lg 
          animate-slideUp
        "
                >
                  <h3 className="text-lg font-bold mb-4">
                    {t("Quick stats", "إحصائيات سريعة")}
                  </h3>
                  <ServiceCharts serviceRequests={serviceRequests} t={t} />
                </div>
                <div
                  className="
          bg-white rounded-2xl p-4 sm:p-5 shadow-md 
          border border-gray-200 
          transition-all duration-300 
          transform hover:-translate-y-1 hover:shadow-lg 
          animate-slideUp
        "
                >
                  <h3 className="text-lg font-bold mb-2">
                    {t("Notifications", "الإشعارات")}
                  </h3>
                  <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                    {" "}
                    {/* pr-2 لإتاحة مساحة لشريط التمرير */}
                    {notifications.length === 0 ? (
                      <div className="text-center py-4 text-sm text-gray-400 border border-dashed border-gray-200 rounded-lg">
                        {t("No notifications", "لا إشعارات حاليا")}
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={`${n.type}-${n.id}`}
                          className={`p-4 rounded-xl shadow-md hover:shadow-lg transition duration-300 flex items-start space-x-3 rtl:space-x-reverse border ${
                            n.type === "service"
                              ? "bg-blue-50 border-blue-200 hover:bg-blue-100"
                              : n.type === "application"
                              ? "bg-green-50 border-green-200 hover:bg-green-100"
                              : "bg-white border-gray-100"
                          }`}
                        >
                          <div className="flex-shrink-0 mt-0.5">
                            <svg
                              className="w-5 h-5 text-blue-500"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                fillRule="evenodd"
                                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                                clipRule="evenodd"
                              ></path>
                            </svg>
                          </div>

                          {/* محتوى الإشعار */}
                          <div className="flex-grow min-w-0">
                            <span className="text-sm font-medium text-gray-800 break-words block">
                              {n.message}
                            </span>
                            {/* إضافة وقت الإشعار */}
                            <span className="text-xs text-gray-400 mt-1 block">
                              {/* افترضنا وجود حقل n.timestamp */}
                              {n.timestamp ? n.timestamp : "منذ قليل"}
                            </span>
                          </div>

                          {/* زر الإغلاق */}
                          <button
                            className="flex-shrink-0 text-gray-400 hover:text-red-500 transition duration-150 p-1 -mr-1 -mt-1 rounded-full hover:bg-red-50"
                            onClick={() => handleDeleteNotification(n)}
                            aria-label={t(
                              "Dismiss notification",
                              "إغلاق الإشعار"
                            )}
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M6 18L18 6M6 6l12 12"
                              ></path>
                            </svg>
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* WORKERS */}
{activeSection === "workers" && (
    <Workers
        allWorkers={workers} // ✅ غير من filteredWorkers إلى workers
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        onAddClick={() => setShowAddWorker(true)}
        filterStatus={filterStatus}
        setFilterStatus={setFilterStatus}
        onEditClick={handleOpenEditWorker}
        onDeleteClick={handleConfirmDeleteWorker}
        getStatusColor={getStatusColor}
        t={t}
        tr={tr}
    />
)}

          {/* SERVICES */}
          {activeSection === "services" && (
            <Services
              servicesPageItems={servicesPageItems}
              servicesPage={servicesPage}
              servicesTotalPages={servicesTotalPages}
              setServicesPage={setServicesPage}
              serviceFilterStatus={serviceFilterStatus}
              setServiceFilterStatus={setServiceFilterStatus}
              serviceFilterType={serviceFilterType}
              setServiceFilterType={setServiceFilterType}
              serviceFilterDateRange={serviceFilterDateRange}
              setServiceFilterDateRange={setServiceFilterDateRange}
              onOpenRequestModal={handleOpenRequestModal}
              onStatusChange={handleUpdateServiceStatus}
              getStatusColor={getStatusColor}
              rtl={rtl}
              t={t}
              workers={workers}
              onAssignWorkerToService={handleAssignWorkerToService}
              darkMode={darkMode}
            />
          )}

          {/* APPLICATIONS */}
          {activeSection === "applications" && (
            <Applications
              jobApplications={filteredApplications}
              filterStatus={applicationsFilterStatus}
              setFilterStatus={setApplicationsFilterStatus}
              onOpenApplicationModal={handleOpenApplicationModal}
              onAcceptApplication={handleAcceptApplication}
              onRejectApplication={handleRejectApplication}
              getStatusColor={getStatusColor}
              t={t}
            />
          )}

          {/* SETTINGS */}
          {activeSection === "settings" && (
            <div className="bg-white p-4 rounded-2xl shadow-sm ">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold">{tr("settings")}</h3>
                <div className="flex gap-2">
                  <a
                    href="/src/component/admin/adminMain.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 bg-gradient-to-r from-blue-500 to-cyan-800 text-white rounded-xl shadow-md hover:from-blue-600 hover:to-cyan-900 transition"
                  >
                    📊 لوحة التحكم المتقدمة
                  </a>
                  <button
                    onClick={() => { setUserForm({ email: "", password: "", is_admin: false }); setShowAddUser(true); }}
                    className="px-3 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-xl shadow-md hover:from-blue-600 hover:to-indigo-600 transition"
                  >
                    إضافة مستخدم
                  </button>
                </div>
              </div>

              {/* Users table */}
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-blue-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-right">البريد الإلكتروني</th>
                      <th className="px-4 py-3 text-center">صلاحية المدير</th>
                      <th className="px-4 py-3 text-center">تاريخ الإنشاء</th>
                      <th className="px-4 py-3 text-center">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {users && users.length > 0 ? (
                      users.map((u) => (
                        <tr key={u.id} className="hover:bg-blue-50 transition-all duration-200">
                          <td className="px-4 py-3 text-right">{u.email}</td>
                          <td className="px-4 py-3 text-center">{u.is_admin ? "نعم" : "لا"}</td>
                          <td className="px-4 py-3 text-center">{u.created_at ? new Date(u.created_at).toLocaleString() : "-"}</td>
                          <td className="px-4 py-3 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => { setEditingUser(u); setUserForm({ email: u.email, password: "", is_admin: !!u.is_admin }); setShowEditUser(true); }}
                                className="px-3 py-1 text-xs bg-green-50 text-green-700 rounded-lg"
                              >
                                تعديل
                              </button>
                              <button
                                onClick={async () => {
                                  if (!confirm("هل أنت متأكد من حذف المستخدم؟")) return;
                                  try {
                                    await deleteUser(u.id);
                                    alert("تم الحذف");
                                  } catch (e) {
                                    alert("فشل الحذف");
                                  }
                                }}
                                className="px-3 py-1 text-xs bg-red-50 text-red-600 rounded-lg"
                              >
                                حذف
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="px-4 py-6 text-center text-gray-500">لا يوجد مستخدمين</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Add User Modal */}
              {showAddUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
                  <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl">
                    <h4 className="font-bold mb-3">إضافة مستخدم</h4>
                    <div className="grid gap-3">
                      <input placeholder="Email" value={userForm.email} onChange={(e) => setUserForm((p) => ({ ...p, email: e.target.value }))} className="px-3 py-2 border rounded-lg" />
                      <input placeholder="Password" type="password" value={userForm.password} onChange={(e) => setUserForm((p) => ({ ...p, password: e.target.value }))} className="px-3 py-2 border rounded-lg" />
                      <label className="flex items-center gap-2"><input type="checkbox" checked={userForm.is_admin} onChange={(e) => setUserForm((p) => ({ ...p, is_admin: e.target.checked }))} /> مدير</label>
                      <div className="flex justify-end gap-2 mt-2">
                        <button onClick={() => setShowAddUser(false)} className="px-3 py-2 border rounded-lg">إلغاء</button>
                        <button onClick={async () => {
                          try {
                            await addUser(userForm);
                            setShowAddUser(false);
                            alert("تم الإضافة");
                          } catch (e) {
                            alert("فشل الإضافة");
                          }
                        }} className="px-3 py-2 bg-blue-600 text-white rounded-lg">حفظ</button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Edit User Modal */}
              {showEditUser && editingUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
                  <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl">
                    <h4 className="font-bold mb-3">تعديل المستخدم</h4>
                    <div className="grid gap-3">
                      <input placeholder="Email" value={userForm.email} onChange={(e) => setUserForm((p) => ({ ...p, email: e.target.value }))} className="px-3 py-2 border rounded-lg" />
                      <input placeholder="New password (leave empty to keep)" type="password" value={userForm.password} onChange={(e) => setUserForm((p) => ({ ...p, password: e.target.value }))} className="px-3 py-2 border rounded-lg" />
                      <label className="flex items-center gap-2"><input type="checkbox" checked={userForm.is_admin} onChange={(e) => setUserForm((p) => ({ ...p, is_admin: e.target.checked }))} /> مدير</label>
                      <div className="flex justify-end gap-2 mt-2">
                        <button onClick={() => { setShowEditUser(false); setEditingUser(null); }} className="px-3 py-2 border rounded-lg">إلغاء</button>
                        <button onClick={async () => {
                          try {
                            await updateUser(editingUser.id, userForm);
                            setShowEditUser(false);
                            setEditingUser(null);
                            alert("تم الحفظ");
                          } catch (e) {
                            alert("فشل الحفظ");
                          }
                        }} className="px-3 py-2 bg-blue-600 text-white rounded-lg">حفظ</button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Modals */}
      {showRequestModal && (
        <RequestModal
          request={currentRequest}
          onClose={() => setShowRequestModal(false)}
          onStatusChange={handleUpdateServiceStatus}
          onAssignWorker={handleAssignWorkerToRequest}
          workers={workers}
          t={t}
          getStatusColor={getStatusColor}
        />
      )}

      {showApplicationModal && (
        <ApplicationModal
          application={currentApplication}
          onClose={() => setShowApplicationModal(false)}
          onAccept={handleAcceptApplication}
          onReject={handleRejectApplication}
          t={t}
          getStatusColor={getStatusColor}
        />
      )}

      {showAddWorker && (
        <WorkerModalAdd
          form={addWorkerForm}
          setForm={setAddWorkerForm}
          onSubmit={handleAddWorker}
          onClose={() => setShowAddWorker(false)}
          t={t}
        />
      )}

      {showEditWorker && (
        <WorkerModalEdit
          form={editWorkerForm}
          setForm={setEditWorkerForm}
          onSubmit={handleSaveEditWorker}
          onClose={() => setShowEditWorker(false)}
          t={t}
        />
      )}

      {showDeleteConfirm && (
        <ConfirmDeleteModal
          message={t(
            "Are you sure you want to delete this worker?",
            "هل أنت متأكد من حذف العاملة؟"
          )}
          onConfirm={handleDeleteWorker}
          onCancel={() => setShowDeleteConfirm(false)}
          t={t}
        />
      )}
    </div>
  );
}
