import React, { useState } from "react";
import { X } from "lucide-react";

export function RequestModal({ request, workers, onClose, onStatusChange, onAssignWorker, t, getStatusColor, darkMode }) {
  if (!request) return null;
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState(request.status || "pending");

  // Helper function to get assigned worker
  const getAssignedWorker = () => {
    try {
      const detailsField = request._details_field;
      const val = request[detailsField];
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

  const assignedWorker = getAssignedWorker();

  const bgClass = darkMode ? "bg-gray-900 text-gray-100" : "bg-white text-gray-800";
  const cardBg = darkMode ? "bg-gray-800" : "bg-gray-50";
  const borderClass = darkMode ? "border-gray-700" : "border-gray-200";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm p-2">
      <div className={`w-full max-w-4xl rounded-2xl shadow-2xl ${bgClass} overflow-y-auto max-h-[90vh] p-6 transition transform`}>
        {/* Header */}
        <div className="flex justify-between items-start border-b pb-4 mb-6 border-gray-200 dark:border-gray-700">
          <div>
            <h2 className="text-2xl font-bold">{request.client_name}</h2>
            <p className="text-sm text-gray-400">{request.source_table}</p>
          </div>
          <div className="flex items-center gap-2">
            <div className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(request.status)}`}>
              {request.status}
            </div>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-700 transition">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Client Info Card */}
          <div className={`p-4 rounded-xl ${cardBg} shadow-sm`}>
            <h3 className="text-lg font-semibold mb-3">{t("Client Info", "معلومات العميل")}</h3>
            <div className="space-y-2">
              <p><strong>{t("Phone", "الهاتف")}:</strong> {request.client_phone}</p>
              <p><strong>{t("Email", "الايميل")}:</strong> {request.client_email || "-"}</p>
              <p><strong>{t("Service type", "نوع الخدمة")}:</strong> {request.service_type || "-"}</p>
              <p><strong>{t("Created at", "تاريخ الإنشاء")}:</strong> {request.created_at ? new Date(request.created_at).toLocaleString() : "-"}</p>
            </div>
          </div>

          {/* Request Details Card */}
          <div className={`p-4 rounded-xl ${cardBg} shadow-sm`}>
            <h3 className="text-lg font-semibold mb-3">{t("Details / Notes", "تفاصيل / ملاحظات")}</h3>
            <div className="space-y-2">
              <p> {(() => {
                try {
                  const details = request[request._details_field];
                  if (!details) return "-";
                  
                  let parsed = details;
                  // Parse if it's a string
                  if (typeof details === "string") {
                    try {
                      parsed = JSON.parse(details);
                    } catch (e) {
                      // إذا فشل parsing، أرجع النص كما هو
                      return details;
                    }
                  }
                  
                  // استخرج الملاحظة من المسافات الفارغة أو raw_text
                  if (parsed.raw_text) {
                    return parsed.raw_text.trim();
                  }
                  if (parsed.notes) {
                    return parsed.notes.trim();
                  }
                  if (parsed.details) {
                    return parsed.details.trim();
                  }
                  if (parsed.description) {
                    return parsed.description.trim();
                  }
                  
                  return "-";
                } catch (e) {
                  return "-";
                }
              })()}</p>
            </div>
          </div>
        </div>

        {/* Actions - Update Section */}
        <div className={`mt-6 p-5 rounded-xl ${cardBg} shadow-sm border ${borderClass}`}>
          <h3 className="text-lg font-semibold mb-4">{t("Manage Request", "إدارة الطلب")}</h3>
          
          <div className="space-y-4">
            {/* Status */}
            <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
              <label className="text-sm font-medium whitespace-nowrap w-full md:w-32">{t("Status", "الحالة")}:</label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className={`flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${borderClass}`}
              >
                <option value="pending">{t("Pending", "قيد الانتظار")}</option>
                <option value="in_progress">{t("In Progress", "قيد التنفيذ")}</option>
                <option value="completed">{t("Completed", "مكتمل")}</option>
              </select>
            </div>

            {/* Current Assigned Worker */}
            <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
              <label className="text-sm font-medium whitespace-nowrap w-full md:w-32">{t("Current Worker", "العاملة الحالية")}:</label>
              <div className={`flex-1 px-3 py-2 rounded-lg ${borderClass} border bg-white dark:bg-gray-300`}>
                <span className="font-medium">
                  {assignedWorker 
                    ? assignedWorker.name 
                    : <span className="text-gray-500">{t("No worker assigned", "لم يتم تعيين عاملة")}</span>
                  }
                </span>
              </div>
            </div>

            {/* Change Worker */}
            <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
              <label className="text-sm font-medium whitespace-nowrap w-full md:w-32">{t("Change Worker", "تغيير العاملة")}:</label>
              <select
                defaultValue=""
                onChange={(e) => {
                  const wid = e.target.value;
                  const w = workers.find((x) => x.id === wid);
                  setSelectedWorker(w || null);
                }}
                className={`flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${borderClass}`}
              >
                <option value="">{t("Keep current", "الاحتفاظ بالحالية")}</option>
                {workers.filter(w => w.status === "متاحة").map(w => (
                  <option key={w.id} value={w.id}>{w.name} {w.phone ? `(${w.phone})` : ""}</option>
                ))}
              </select>
            </div>

            {/* Update Button */}
            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  if (selectedStatus !== request.status) {
                    onStatusChange(request.source_table, request.id, selectedStatus);
                  }
                  if (selectedWorker) {
                    // إذا كانت هناك عاملة قديمة معينة، حررها أولاً
                    if (assignedWorker && assignedWorker.id !== selectedWorker.id) {
                      // سيتم التعامل معه من خلال callback في الـ parent
                    }
                    onAssignWorker(request.source_table, request.id, selectedWorker, assignedWorker);
                  }
                  if (selectedStatus === request.status && !selectedWorker) {
                    alert(t("No changes made", "لم يتم إجراء أي تغييرات"));
                  }
                }}
                className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg shadow-md hover:from-blue-600 hover:to-indigo-700 transition font-medium"
              >
                {t("Update", "تحديث")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
