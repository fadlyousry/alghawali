import React, { useState } from "react";
import { ServiceDetailsModal } from "../Modals/ServiceDetailsModal";

export function Services({
  servicesPageItems,
  servicesPage,
  servicesTotalPages,
  setServicesPage,
  serviceFilterStatus,
  setServiceFilterStatus,
  serviceFilterType,
  setServiceFilterType,
  serviceFilterDateRange,
  setServiceFilterDateRange,
  onOpenRequestModal,
  onStatusChange,
  getStatusColor,
  rtl,
  t,
  workers,
  onAssignWorkerToService,
  darkMode,
}) {
  const [assignWorkerModal, setAssignWorkerModal] = useState({ show: false, service: null });
  const [serviceDetailsModal, setServiceDetailsModal] = useState({ show: false, service: null });
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [filterBySpecialty, setFilterBySpecialty] = useState(true);
  const handleFilterChange = (filterSetter) => {
    // لا نحتاج لـ setServicesPage(1) هنا لأننا نغير حالة
    // في المكون الأب، الذي يعيد فلترة البيانات ويقوم بـ setServicesPage(1) ضمنياً
    filterSetter((prev) => prev);
    setServicesPage(1);
  };

  const handleStatusButtonClick = (table) => {
    setServiceFilterType((prev) => (prev === table ? "" : table));
    setServicesPage(1);
  };

  const handleResetFilters = () => {
    setServiceFilterStatus("");
    setServiceFilterType("");
    setServiceFilterDateRange("all");
    setServicesPage(1);
  };

  // رؤوس الأعمدة للجدول
  const tableHeaders = [
    { label: t("Client Name", "اسم العميل"), key: "client_name" },
    { label: t("Service Type", "نوع الخدمة"), key: "service_type" },
    { label: t("Contact", "التواصل"), key: "client_phone" },
    { label: t("Assigned Worker", "العاملة المعيّنة"), key: "assigned_worker" },
    { label: t("Status", "الحالة"), key: "status" },
    { label: t("Date", "التاريخ"), key: "created_at" },
    { label: t("Actions", "الإجراءات"), key: "actions" },
  ];

  // دالة مساعدة لاستخراج اسم العاملة
  const getAssignedWorkerName = (r) => {
    const detailsField = r._details_field;
    try {
      const val = r[detailsField];
      if (val) {
        const parsed = typeof val === "string" ? JSON.parse(val) : val;
        return parsed && parsed._assigned_worker
          ? parsed._assigned_worker.name
          : t("Unassigned", "غير معيّنة");
      }
    } catch (e) {
      return t("Unassigned", "غير معيّنة");
    }
    return t("Unassigned", "غير معيّنة");
  };

  return (
    <div className="space-y-4">
      {/* --- Controls and Filters Section --- */}
      <div className="flex flex-wrap gap-3 items-center justify-between">
        {/* Buttons for Service Type Filter */}
        <div className="flex flex-wrap md:flex-nowrap gap-2 w-full md:w-auto">
          {[
            {
              label: t("Cleaning Requests", "طلبات التنظيف"),
              table: "cleaning_requests",
            },
            {
              label: t("Service Cleaning", "خدمات التنظيف"),
              table: "service_cleaning_requests",
            },
            {
              label: t("General Services", "الخدمات العامة"),
              table: "service_requests",
            },
          ].map((sct) => (
            <button
              key={sct.table}
              onClick={() => handleStatusButtonClick(sct.table)}
              className={`flex-1 md:flex-none px-4 py-2 text-sm rounded-lg transition-all font-medium shadow-md ${
                serviceFilterType === sct.table
                  ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg"
                  : "bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              {sct.label}
            </button>
          ))}
        </div>

        {/* Status and Date Range Filters + Reset */}
        <div className="flex items-center gap-2">
          <select
            value={serviceFilterStatus}
            onChange={(e) => {
              setServiceFilterStatus(e.target.value);
              handleFilterChange(() => {});
            }}
            className="px-4 py-2 rounded-lg text-sm bg-green-50 text-gray-700 border-0 font-medium"
          >
            <option value="">{t("All Status", "كل الحالات")}</option>
            <option value="pending">
              {t("Pending", "قيد الانتظار")}
            </option>
            <option value="in_progress">
              {t("In Progress", "قيد التنفيذ")}
            </option>
            <option value="completed">{t("Completed", "مكتمل")}</option>
          </select>

          <select
            value={serviceFilterDateRange}
            onChange={(e) => {
              setServiceFilterDateRange(e.target.value);
              handleFilterChange(() => {});
            }}
            className="px-4 py-2 rounded-lg text-sm bg-green-50 text-gray-700 border-0 font-medium"
          >
            <option value="all">{t("All Time", "كل الأوقات")}</option>
            <option value="today">{t("Today", "اليوم")}</option>
            <option value="week">{t("Last 7 Days", "آخر 7 أيام")}</option>
            <option value="month">{t("Last 30 Days", "آخر 30 يوم")}</option>
          </select>

          <button
            onClick={handleResetFilters}
            className="px-4 py-2 text-sm bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-medium"
          >
            {t("Reset", "إعادة تعيين")}
          </button>
        </div>
      </div>

      {/* -------------------------------------- */}
      {/* Mobile View: Cards Grid (sm and up) */}
      {/* -------------------------------------- */}
      <div className="grid sm:grid-cols-1 md:hidden gap-4 mb-6">
        {servicesPageItems.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            {t("No service requests found.", "لم يتم العثور على طلبات خدمات.")}
          </div>
        ) : (
          servicesPageItems.map((r) => (
            <article
              key={`${r.source_table}-${r.id}`}
              className="bg-white rounded-xl p-4 shadow-sm border transition transform hover:shadow-lg"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-lg">{r.client_name}</h3>
                  <div className="text-sm text-gray-600 mt-1">
                    {r.service_type || "-"}
                  </div>
                  <div className="text-xs text-gray-400 mt-2">
                    {r.client_phone}
                  </div>
                </div>

                <div className="text-right">
                  <div
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                      r.status
                    )}`}
                  >
                    {t(r.status, r.status)}
                  </div>
                  <div className="text-xs text-gray-500 mt-2">
                    {r.created_at
                      ? new Date(r.created_at).toLocaleDateString(
                          rtl ? "ar-EG" : "en-US"
                        )
                      : "-"}
                  </div>
                </div>
              </div>

              {/* Notes Section */}
              {(() => {
                const detailsField = r._details_field;
                try {
                  const val = r[detailsField];
                  if (val) {
                    const parsed = typeof val === "string" ? JSON.parse(val) : val;
                    const notes = parsed?.raw_text || parsed?.notes || parsed?.description || "";
                    if (notes) {
                      return (
                        <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                          <p className="text-xs font-semibold text-blue-900 mb-1">
                            {t("Notes", "الملاحظات")}:
                          </p>
                          <p className="text-sm text-blue-800">
                            {notes}
                          </p>
                        </div>
                      );
                    }
                  }
                } catch (e) {
                  return null;
                }
                return null;
              })()}

              <div className="mt-3 text-sm text-slate-700">
                {t("Assigned", "المعيّنة")}:{" "}
                <strong>{getAssignedWorkerName(r)}</strong>
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => setServiceDetailsModal({ show: true, service: r })}
                  className="flex-1 px-3 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm rounded-lg hover:from-blue-600 hover:to-blue-700 transition shadow-sm font-medium"
                >
                  {t("Details", "تفاصيل")}
                </button>
                <button
                  onClick={() => {
                    if (r.status !== "in_progress") {
                      setAssignWorkerModal({ show: true, service: r });
                    }
                  }}
                  disabled={r.status === "in_progress"}
                  title={r.status === "in_progress" ? t("Service is in progress", "الخدمة قيد التنفيذ بالفعل") : t("Mark as In Progress", "وضع قيد التنفيذ")}
                  className={`flex-1 px-3 py-2 text-sm rounded-lg transition shadow-sm font-medium ${
                    r.status === "in_progress"
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-gradient-to-r from-yellow-500 to-yellow-600 text-white hover:from-yellow-600 hover:to-yellow-700"
                  }`}
                >
                  {t("Progress", "تنفيذ")}
                </button>
                <div className="w-1"></div>
                <button
                  onClick={() =>
                    onStatusChange(r.source_table, r.id, "completed")
                  }
                  disabled={r.status === "completed"}
                  title={r.status === "completed" ? t("Already completed", "مكتمل بالفعل") : t("Mark as Complete", "إنهاء الطلب")}
                  className={`flex-1 px-3 py-2 text-sm rounded-lg transition shadow-sm font-medium ${
                    r.status === "completed"
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700"
                  }`}
                >
                  {t("Complete", "إنهاء")}
                </button>
              </div>
            </article>
          ))
        )}
      </div>

      {/* -------------------------------------- */}
      {/* Desktop View: Interactive Table (md and up) */}
      {/* -------------------------------------- */}
      <div className="hidden md:block bg-white rounded-xl shadow-lg overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-blue-50 border-b border-gray-200">
            <tr>
              {tableHeaders.map((header) => (
                <th
                  key={header.key}
                  scope="col"
                  className={`px-6 py-4 text-sm font-bold text-gray-800 ${
                    rtl ? "text-right" : "text-left"
                  }`}
                >
                  {header.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {servicesPageItems.length === 0 ? (
              <tr>
                <td
                  colSpan={tableHeaders.length}
                  className="px-6 py-4 text-center text-sm text-gray-500"
                >
                  {t("No service requests found.", "لم يتم العثور على طلبات خدمات مطابقة للمعايير.")}
                </td>
              </tr>
            ) : (
              servicesPageItems.map((r) => (
                <tr
                  key={`${r.source_table}-${r.id}`}
                  className="hover:bg-blue-50 transition-all duration-200"
                >
                  {/* Client Name */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {r.client_name}
                  </td>
                  {/* Service Type */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {r.service_type || "-"}
                  </td>
                  {/* Contact */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {r.client_phone}
                  </td>
                  {/* Assigned Worker */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {getAssignedWorkerName(r)}
                  </td>
                  {/* Status */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(
                        r.status
                      )}`}
                    >
                      {t(r.status, r.status)}
                    </span>
                  </td>
                  {/* Date */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {r.created_at
                      ? new Date(r.created_at).toLocaleDateString(
                          rtl ? "ar-EG" : "en-US"
                        )
                      : "-"}
                  </td>
                  {/* Actions */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2 flex rtl:space-x-reverse">
                    <button
                      onClick={() => setServiceDetailsModal({ show: true, service: r })}
                      className="px-4 py-1.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition shadow-sm font-medium text-xs"
                      title={t("Details", "تفاصيل")}
                    >
                      {t("Details", "تفاصيل")}
                    </button>
                    <button
                      onClick={() => {
                        if (r.status !== "in_progress") {
                          setAssignWorkerModal({ show: true, service: r });
                        }
                      }}
                      disabled={r.status === "in_progress"}
                      title={r.status === "in_progress" ? t("Service is in progress", "الخدمة قيد التنفيذ بالفعل") : t("Mark as In Progress", "وضع قيد التنفيذ")}
                      className={`px-4 py-1.5 rounded-lg transition shadow-sm font-medium text-xs ${
                        r.status === "in_progress"
                          ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                          : "bg-gradient-to-r from-yellow-500 to-yellow-600 text-white hover:from-yellow-600 hover:to-yellow-700"
                      }`}
                    >
                      {t("Progress", "تنفيذ")}
                    </button>
                    <div className="w-1"></div>
                    <button
                      onClick={() =>
                        onStatusChange(r.source_table, r.id, "completed")
                      }
                      disabled={r.status === "completed"}
                      title={r.status === "completed" ? t("Already completed", "مكتمل بالفعل") : t("Mark as Complete", "إنهاء الطلب")}
                      className={`px-4 py-1.5 rounded-lg transition shadow-sm font-medium text-xs ${
                        r.status === "completed"
                          ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                          : "bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700"
                      }`}
                    >
                      {t("Complete", "إنهاء")}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      
      {/* --- Pagination Section --- */}
      {servicesPageItems.length > 0 && (
        <div className="hidden md:flex items-center justify-between bg-white p-4 rounded-xl shadow-sm mt-6">
          <div className="text-sm text-gray-600 font-medium">
            {t("Showing", "عرض")}{" "}
            <span className="font-bold">{(servicesPage - 1) * 10 + 1}</span> {t("to", "إلى")}{" "}
            <span className="font-bold">
              {Math.min(servicesPage * 10, servicesPageItems.length + (servicesPage - 1) * 10)}
            </span>{" "}
            {t("of", "من")}{" "}
            <span className="font-bold">{servicesTotalPages * 10}</span>{" "}
            {t("results", "نتائج")}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setServicesPage((p) => Math.max(1, p - 1))}
              disabled={servicesPage === 1}
              className="p-2 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              ‹
            </button>
            <div className="flex items-center gap-1">
              {Array.from({ length: servicesTotalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                const show =
                  Math.abs(pageNum - servicesPage) <= 2 ||
                  pageNum === 1 ||
                  pageNum === servicesTotalPages;

                if (!show) {
                  if (pageNum === 2 && servicesPage > 4)
                    return (
                      <span key={pageNum} className="px-2 py-1 text-gray-500">
                        ...
                      </span>
                    );
                  if (
                    pageNum === servicesTotalPages - 1 &&
                    servicesPage < servicesTotalPages - 3
                  )
                    return (
                      <span key={pageNum} className="px-2 py-1 text-gray-500">
                        ...
                      </span>
                    );
                  return null;
                }
                return (
                  <button
                    key={pageNum}
                    onClick={() => setServicesPage(pageNum)}
                    className={`w-8 h-8 rounded-lg font-semibold transition ${
                      servicesPage === pageNum
                        ? "bg-blue-600 text-white"
                        : "border border-gray-300 hover:bg-gray-100"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>
            <button
              onClick={() =>
                setServicesPage((p) => Math.min(servicesTotalPages, p + 1))
              }
              disabled={servicesPage === servicesTotalPages}
              className="p-2 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              ›
            </button>
          </div>
        </div>
      )}

      {/* Worker Selection Modal */}
      {assignWorkerModal.show && assignWorkerModal.service && (
        <div className="fixed inset-0 bg-black/30 bg-opacity-20 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full">
            
            {/* Header */}
            <div className="p-5 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-semibold text-gray-800 text-lg">{t("Select Worker", "اختر العاملة")}</h3>
              <button
                onClick={() => { setAssignWorkerModal({ show: false, service: null }); setSelectedWorker(null); setFilterBySpecialty(true); }}
                className="text-gray-400 hover:text-gray-600 text-2xl w-8 h-8 flex items-center justify-center"
              >
                ×
              </button>
            </div>

            {/* Service Info + Filter Toggle */}
            <div className="p-4 bg-gray-50 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="text-sm">
                  <div className="text-gray-500">{t("Service Type", "نوع الخدمة")}:</div>
                  <div className="font-semibold text-gray-800 mt-1">{assignWorkerModal.service.service_type || t("Service", "الخدمة")}</div>
                </div>
                <button
                  onClick={() => setFilterBySpecialty(!filterBySpecialty)}
                  className={`w-10 h-10 rounded-lg transition-all flex items-center justify-center ${
                    filterBySpecialty ? "bg-blue-500 text-white" : "bg-gray-200 text-gray-500"
                  }`}
                  title={filterBySpecialty ? t("Filter on", "الفلتر مفعل") : t("Filter off", "الفلتر معطل")}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Workers List */}
            <div className="p-4 max-h-96 overflow-y-auto">
              {workers && workers.length > 0 ? (
                (() => {
                  const filteredWorkers = filterBySpecialty
                    ? workers.filter(w => (w.status === "متاحة" || w.status === "available") && 
                                           (w.specialty === assignWorkerModal.service.service_type || 
                                            w.specialization === assignWorkerModal.service.service_type))
                    : workers.filter(w => w.status === "متاحة" || w.status === "available");
                  
                  return filteredWorkers.length > 0 ? (
                    filteredWorkers.map(worker => (
                      <button
                        key={worker.id}
                        onClick={() => setSelectedWorker(worker)}
                        dir={rtl ? "rtl" : "ltr"}
                        className={`w-full p-3 rounded-lg border transition mb-2 ${
                          rtl ? "text-right" : "text-left"
                        } ${
                          selectedWorker?.id === worker.id
                            ? "border-blue-400 bg-blue-50"
                            : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex-1 font-semibold text-gray-900">{worker.name}</div>
                          <span className="text-xs text-gray-500 font-normal whitespace-nowrap">({worker.specialty || worker.specialization || t("General", "عام")})</span>
                          {selectedWorker?.id === worker.id && (
                            <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0">
                              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            </div>
                          )}
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-500 text-sm">{filterBySpecialty ? t("No available workers with this specialty", "لا توجد عاملات متاحة بهذا التخصص") : t("No available workers", "لا توجد عاملات متاحة")}</p>
                      {filterBySpecialty && (
                        <button
                          onClick={() => setFilterBySpecialty(false)}
                          className="mt-3 text-blue-600 hover:text-blue-700 text-sm font-medium"
                        >
                          {t("Show all available workers", "عرض جميع العاملات المتاحة")}
                        </button>
                      )}
                    </div>
                  );
                })()
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500 text-sm">{t("No workers found", "لا توجد عاملات")}</p>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="p-4 border-t border-gray-200 flex gap-3">
              <button
                onClick={() => { setAssignWorkerModal({ show: false, service: null }); setSelectedWorker(null); setFilterBySpecialty(true); }}
                className="flex-1 px-4 py-2 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition text-sm"
              >
                {t("Cancel", "إلغاء")}
              </button>
              <button
                onClick={() => {
                  if (selectedWorker && assignWorkerModal.service) {
                    onAssignWorkerToService(assignWorkerModal.service, selectedWorker);
                    setAssignWorkerModal({ show: false, service: null });
                    setSelectedWorker(null);
                    setFilterBySpecialty(true);
                  }
                }}
                disabled={!selectedWorker}
                className="flex-1 px-4 py-2 rounded-lg bg-blue-500 text-white font-medium hover:bg-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                {t("Assign", "تعيين")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Service Details Modal */}
      {serviceDetailsModal.show && (
        <ServiceDetailsModal
          service={serviceDetailsModal.service}
          onClose={() => setServiceDetailsModal({ show: false, service: null })}
          t={t}
          getStatusColor={getStatusColor}
          darkMode={darkMode}
          workers={workers}
          onAssignWorker={onAssignWorkerToService}
        />
      )}
    </div>
  );
}