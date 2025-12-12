import React, { useState, useMemo } from "react";
import { X, User, Phone, Mail, Calendar, CheckCircle, Filter } from "lucide-react";

export function ServiceDetailsModal({ service, onClose, t, getStatusColor, darkMode, workers, onAssignWorker }) {
  const [showWorkerSelection, setShowWorkerSelection] = useState(false);
  const [selectedWorkerForAssignment, setSelectedWorkerForAssignment] = useState(null);
  const [filterBySpecialty, setFilterBySpecialty] = useState(false);
  const [updatedAssignedWorker, setUpdatedAssignedWorker] = useState(null);
  if (!service) return null;

  // Helper function to get assigned worker details from service_details
  const getAssignedWorker = () => {
    try {
      const detailsField = service._details_field;
      const val = service[detailsField];
      if (val) {
        const parsed = typeof val === "string" ? JSON.parse(val) : val;
        if (parsed && parsed._assigned_worker) {
          return parsed._assigned_worker;
        }
      }
    } catch (e) {
      return null;
    }
    return null;
  };

  // Helper function to get selected worker from service_details
  const getSelectedWorker = () => {
    try {
      const detailsField = service._details_field;
      const val = service[detailsField];
      if (val) {
        const parsed = typeof val === "string" ? JSON.parse(val) : val;
        if (parsed && parsed.selected_worker) {
          return parsed.selected_worker;
        }
      }
    } catch (e) {
      return null;
    }
    return null;
  };

  const assignedWorker = getAssignedWorker();
  const selectedWorker = getSelectedWorker();

  // Get available workers (status = "متاحة")
  const availableWorkers = useMemo(() => {
    if (!workers) return [];
    
    // Filter only workers with status "متاحة" (available)
    if (Array.isArray(workers)) {
      return workers.filter((w) => w.status === "متاحة");
    }
    return [];
  }, [workers]);

  // Filter workers by specialty if enabled
  const filteredWorkers = useMemo(() => {
    if (!filterBySpecialty || !service || !service.service_type) {
      return availableWorkers;
    }
    // Filter workers whose specialty matches the service type
    return availableWorkers.filter((w) => w.specialty === service.service_type);
  }, [availableWorkers, filterBySpecialty, service]);

  const bgClass = darkMode ? "bg-gray-900 text-gray-100" : "bg-white text-gray-800";
  const cardBg = darkMode ? "bg-gray-800" : "bg-gray-50";
  const borderClass = darkMode ? "border-gray-700" : "border-gray-200";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm p-2">
      <div className={`w-full max-w-3xl rounded-2xl shadow-2xl ${bgClass} overflow-y-auto max-h-[90vh] p-6 transition transform`}>
        {/* Header */}
        <div className="flex justify-between items-start border-b pb-4 mb-6" style={{ borderColor: borderClass }}>
          <div>
            <h2 className="text-2xl font-bold">{t("Service Details", "تفاصيل الخدمة")}</h2>
            <p className="text-sm text-gray-400 mt-1">{service.client_name}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-700 transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Service Info Card */}
          <div className={`p-5 rounded-xl ${cardBg} shadow-sm`}>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <span className="w-1 h-6 bg-blue-500 rounded"></span>
              {t("Service Information", "معلومات الخدمة")}
            </h3>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide">
                  {t("Client Name", "اسم العميل")}
                </p>
                <p className="font-semibold text-base">{service.client_name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide">
                  {t("Service Type", "نوع الخدمة")}
                </p>
                <p className="font-semibold text-base">{service.service_type || "-"}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide">
                  {t("Phone", "الهاتف")}
                </p>
                <p className="font-semibold text-base flex items-center gap-2">
                  <Phone size={16} className="text-blue-500" />
                  {service.client_phone}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide">
                  {t("Email", "البريد الإلكتروني")}
                </p>
                <p className="font-semibold text-base flex items-center gap-2">
                  <Mail size={16} className="text-green-500" />
                  {service.client_email || "-"}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide">
                  {t("Date Created", "تاريخ الإنشاء")}
                </p>
                <p className="font-semibold text-base flex items-center gap-2">
                  <Calendar size={16} className="text-orange-500" />
                  {service.created_at
                    ? new Date(service.created_at).toLocaleDateString("ar-EG", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })
                    : "-"}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide">
                  {t("Status", "الحالة")}
                </p>
                <div className={`inline-block px-3 py-1 rounded-full text-sm font-semibold mt-1 ${getStatusColor(service.status)}`}>
                  {t(service.status, service.status)}
                </div>
              </div>
            </div>
          </div>

          {/* Selected Worker Card */}
          <div className={`p-5 rounded-xl ${cardBg} shadow-sm`}>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <span className="w-1 h-6 bg-purple-500 rounded"></span>
              {t("Requested Worker", "العاملة المطلوبة")}
            </h3>
            {selectedWorker ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-purple-50 dark:bg-purple-900/20">
                  <User size={32} className="text-purple-500 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">
                      {t("Worker Name", "اسم العاملة")}
                    </p>
                    <p className="font-bold text-lg">{selectedWorker.name}</p>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">
                    {t("Nationality", "الجنسية")}
                  </p>
                  <p className="font-semibold text-base">{selectedWorker.nationality || "-"}</p>
                </div>

                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">
                    {t("Phone", "الهاتف")}
                  </p>
                  <p className="font-semibold text-base flex items-center gap-2">
                    <Phone size={16} className="text-blue-500" />
                    {selectedWorker.phone || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">
                    {t("Email", "البريد الإلكتروني")}
                  </p>
                  <p className="font-semibold text-base flex items-center gap-2">
                    <Mail size={16} className="text-green-500" />
                    {selectedWorker.email || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">
                    {t("Specialty", "التخصص")}
                  </p>
                  <p className="font-semibold text-base">{selectedWorker.specialty || "-"}</p>
                </div>

                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">
                    {t("Experience", "سنوات الخبرة")}
                  </p>
                  <p className="font-semibold text-base">{selectedWorker.experience ? `${selectedWorker.experience} سنة` : "-"}</p>
                </div>

                {selectedWorker.rating && (
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">
                      {t("Rating", "التقييم")}
                    </p>
                    <p className="font-semibold text-base">⭐ {selectedWorker.rating}</p>
                  </div>
                )}

                {/* Action Buttons for Selected Worker */}
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => {
                      if (onAssignWorker && selectedWorker) {
                        onAssignWorker(service, selectedWorker);
                        setShowWorkerSelection(false);
                      }
                    }}
                    className="flex-1 px-3 py-2 rounded-lg bg-green-500 hover:bg-green-600 text-white text-sm font-medium transition"
                  >
                    {t("Assign This Worker", "تعيين هذه العاملة")}
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800">
                <p className="text-yellow-800 dark:text-yellow-200 font-medium">
                  {t("No worker selected", "لم يتم اختيار أي عاملة")}
                </p>
              </div>
            )}
          </div>

          {/* Assigned Worker Card */}
          <div className={`p-5 rounded-xl ${cardBg} shadow-sm`}>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <span className="w-1 h-6 bg-green-500 rounded"></span>
              {t("Assigned Worker", "العاملة المعيّنة")}
            </h3>
            {updatedAssignedWorker || assignedWorker ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                  <User size={32} className="text-blue-500 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">
                      {t("Worker Name", "اسم العاملة")}
                    </p>
                    <p className="font-bold text-lg">{(updatedAssignedWorker || assignedWorker).name}</p>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">
                    {t("Phone", "الهاتف")}
                  </p>
                  <p className="font-semibold text-base flex items-center gap-2">
                    <Phone size={16} className="text-blue-500" />
                    {(updatedAssignedWorker || assignedWorker).phone || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">
                    {t("Email", "البريد الإلكتروني")}
                  </p>
                  <p className="font-semibold text-base flex items-center gap-2">
                    <Mail size={16} className="text-green-500" />
                    {(updatedAssignedWorker || assignedWorker).email || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">
                    {t("Assigned At", "تاريخ التعيين")}
                  </p>
                  <p className="font-semibold text-base flex items-center gap-2">
                    <CheckCircle size={16} className="text-green-500" />
                    {(updatedAssignedWorker || assignedWorker).assigned_at
                      ? new Date((updatedAssignedWorker || assignedWorker).assigned_at).toLocaleDateString("ar-EG", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "-"}
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800">
                <p className="text-yellow-800 dark:text-yellow-200 font-medium">
                  {t("No worker assigned yet", "لم يتم تعيين أي عاملة حتى الآن")}
                </p>
              </div>
            )}

            {/* Action Button - Always visible */}
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => setShowWorkerSelection(true)}
                className="flex-1 px-3 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium transition"
              >
                {assignedWorker ? t("Change Worker", "تغيير العاملة") : t("Assign Worker", "تعيين عاملة")}
              </button>
            </div>
          </div>
        </div>

        {/* Close Button */}
        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-lg bg-gray-500 hover:bg-gray-600 text-white font-semibold transition"
          >
            {t("Close", "إغلاق")}
          </button>
        </div>

        {/* Worker Selection Section */}
        {showWorkerSelection && (
          <div className="mt-6 pt-6 border-t" style={{ borderColor: borderClass }}>
            <div className="flex justify-between items-center mb-4">
              <h4 className="text-lg font-semibold">{t("Select a Worker", "اختر عاملة")}</h4>
              {service && service.service_type && (
                <button
                  onClick={() => setFilterBySpecialty(!filterBySpecialty)}
                  title={filterBySpecialty ? t("Show all available workers", "اعرض جميع العاملات المتاحة") : t("Filter by service type", "فلتر حسب نوع الخدمة")}
                  className={`p-2 rounded-lg transition ${
                    filterBySpecialty
                      ? "bg-blue-500 text-white hover:bg-blue-600"
                      : "bg-gray-300 text-gray-700 hover:bg-gray-400 dark:bg-gray-600 dark:text-gray-200"
                  }`}
                >
                  <Filter size={20} />
                </button>
              )}
            </div>

            {filterBySpecialty && service && service.service_type && (
              <div className="mb-4 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  {t("Filtering by service type", "تصفية حسب نوع الخدمة")}: <strong>{service.service_type}</strong>
                </p>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-64 overflow-y-auto">
              {filteredWorkers && filteredWorkers.length > 0 ? (
                filteredWorkers.map((worker) => (
                  <div
                    key={worker.id}
                    onClick={() => setSelectedWorkerForAssignment(worker.id)}
                    className={`p-4 rounded-lg cursor-pointer transition border-2 ${
                      selectedWorkerForAssignment === worker.id
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                        : `border-gray-200 dark:border-gray-700 hover:border-blue-300`
                    }`}
                  >
                    <p className="font-bold">{worker.name}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{worker.specialty || "-"}</p>
                    <p className="text-xs text-gray-500 mt-1">📞 {worker.phone || "-"}</p>
                  </div>
                ))
              ) : (
                <p className="text-gray-500">{t("No workers available", "لا توجد عاملات متاحة")}</p>
              )}
            </div>

            {/* Worker Selection Buttons */}
            <div className="mt-4 flex gap-3">
              <button
                onClick={() => setShowWorkerSelection(false)}
                className="flex-1 px-4 py-2 rounded-lg border border-gray-300 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              >
                {t("Cancel", "إلغاء")}
              </button>
              <button
                onClick={() => {
                  if (selectedWorkerForAssignment && onAssignWorker) {
                    const workerToAssign = availableWorkers.find((w) => w.id === selectedWorkerForAssignment);
                    if (workerToAssign) {
                      // Update locally first for immediate feedback
                      setUpdatedAssignedWorker({
                        id: workerToAssign.id,
                        name: workerToAssign.name,
                        phone: workerToAssign.phone || null,
                        email: workerToAssign.email || null,
                        assigned_at: new Date().toISOString(),
                      });
                      // Call the assign function
                      onAssignWorker(service, workerToAssign);
                      setShowWorkerSelection(false);
                      setSelectedWorkerForAssignment(null);
                    }
                  }
                }}
                disabled={!selectedWorkerForAssignment}
                className="flex-1 px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t("Assign Selected Worker", "تعيين العاملة المختارة")}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
