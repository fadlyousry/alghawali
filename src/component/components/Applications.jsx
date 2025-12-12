import React, { useState, useMemo } from "react";
import { Filter, Search, ChevronLeft, ChevronRight } from "lucide-react";

export function Applications({
  jobApplications,
  filterStatus,
  setFilterStatus,
  onOpenApplicationModal,
  onAcceptApplication,
  onRejectApplication,
  getStatusColor,
  t,
}) {
  // Helper function to display status in Arabic
  const getStatusDisplay = (status) => {
    const statusMap = {
      pending: "قيد الانتظار",
      مقبول: "مقبول",
      accepted: "مقبول",
      مرفوض: "مرفوض",
      rejected: "مرفوض",
    };
    return statusMap[status] || status;
  };

  // Helper function to normalize status for filtering
  const normalizeStatus = (status) => {
    const statusMap = {
      "قيد الانتظار": "قيد الانتظار",
      pending: "قيد الانتظار",
      مقبول: "مقبول",
      accepted: "مقبول",
      مرفوض: "مرفوض",
      rejected: "مرفوض",
    };
    return statusMap[status] || status;
  };

  // small helper to render applicant initials for avatar
  const getInitials = (name) => {
    if (!name) return "--";
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [removedApplications, setRemovedApplications] = useState(new Set());
  const [alertState, setAlertState] = useState({
    show: false,
    type: "",
    app: null,
  });
  const rowsPerPage = 10;

  // Filter applications by status and search query
  const filteredApplications = useMemo(() => {
    return jobApplications.filter((app) => {
      if (removedApplications.has(app.id)) return false;
      const statusMatch =
        !filterStatus || normalizeStatus(app.status) === filterStatus;
      const searchMatch =
        app.applicant_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.job_position.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.applicant_phone.includes(searchQuery) ||
        app.applicant_email.toLowerCase().includes(searchQuery.toLowerCase());
      return statusMatch && searchMatch;
    });
  }, [jobApplications, filterStatus, searchQuery, removedApplications]);

  // Pagination logic
  const totalPages = Math.ceil(filteredApplications.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedApplications = filteredApplications.slice(
    startIndex,
    startIndex + rowsPerPage
  );

  // Handlers for accept/reject with removal
  const handleAccept = (app) => {
    setAlertState({ show: true, type: "accept", app: app });
  };

  const handleReject = (app) => {
    setAlertState({ show: true, type: "reject", app: app });
  };

  const confirmAction = () => {
    if (alertState.type === "accept") {
      onAcceptApplication(alertState.app);
    } else if (alertState.type === "reject") {
      onRejectApplication(alertState.app);
    }
    setAlertState({ show: false, type: "", app: null });
  };

  const cancelAction = () => {
    setAlertState({ show: false, type: "", app: null });
  };

  return (
    <div className="space-y-4">
      {/* Search + Filter on one line (responsive) - Both in same row */}
      <div className="flex gap-3 items-center">
        {/* Search Box */}
        <div className="flex items-center gap-3 bg-blue-50 px-4 py-2 rounded-xl shadow-md flex-1">
          <Search size={18} className="text-blue-500" />
          <input
            type="text"
            placeholder={t(
              "Search by name, position, phone or email...",
              "ابحث بالاسم أو الوظيفة أو الهاتف أو البريد..."
            )}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-3 py-2 bg-transparent focus:outline-none text-sm"
          />
        </div>

        {/* Filter Box - Desktop shows box, Mobile shows icon only */}
        <div className="hidden md:flex bg-green-50 px-4 py-2 rounded-xl shadow-md flex items-center gap-2 flex-shrink-0">
          <Filter size={18} className="text-green-500" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 bg-transparent focus:outline-none text-sm"
          >
            <option value="">{t("All", "الكل")}</option>
            <option value="قيد الانتظار">{t("Pending", "قيد الانتظار")}</option>
            <option value="مقبول">{t("Accepted", "مقبول")}</option>
            <option value="مرفوض">{t("Rejected", "مرفوض")}</option>
          </select>
        </div>

        {/* Mobile Filter Icon - Shows only icon, dropdown hidden */}
        <div className="md:hidden relative">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          >
            <option value="">{t("All", "الكل")}</option>
            <option value="قيد الانتظار">{t("Pending", "قيد الانتظار")}</option>
            <option value="مقبول">{t("Accepted", "مقبول")}</option>
            <option value="مرفوض">{t("Rejected", "مرفوض")}</option>
          </select>
          <div className="bg-green-50 px-4 py-2 rounded-xl shadow-md flex items-center pointer-events-none">
            <Filter size={18} className="text-green-500" />
          </div>
        </div>
      </div>

      {/* Desktop Table View (improved with separate phone and email columns) */}
      <div className="hidden md:block bg-white rounded-xl shadow-lg overflow-x-auto">
        <table className="w-full">
          <thead className="bg-blue-50 border-b border-gray-200">
            <tr className="text-sm text-gray-800">
              <th className="px-6 py-4 text-center font-bold whitespace-nowrap">
                #
              </th>
              <th className="px-6 py-4 text-right font-bold whitespace-nowrap">
                {t("Applicant", "المتقدم")}
              </th>
              <th className="px-6 py-4 text-right font-bold whitespace-nowrap">
                {t("Job Title", "المسمى الوظيفي")}
              </th>
              <th className="px-6 py-4 text-right font-bold whitespace-nowrap">
                {t("Phone", "الهاتف")}
              </th>
              <th className="px-6 py-4 text-right font-bold whitespace-nowrap">
                {t("Email", "البريد الإلكتروني")}
              </th>
              <th className="px-6 py-4 text-center font-bold whitespace-nowrap">
                {t("Status", "الحالة")}
              </th>
              <th className="px-6 py-4 text-center font-bold whitespace-nowrap">
                {t("Actions", "الإجراءات")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {paginatedApplications.map((app, index) => (
              <tr
                key={app.id}
                className="hover:bg-blue-50 transition-all duration-200"
              >
                <td className="px-6 py-4 text-center text-sm font-semibold text-gray-500">
                  {startIndex + index + 1}
                </td>
                <td className="px-6 py-4 align-middle">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                      {getInitials(app.applicant_name)}
                    </div>
                    <div className="text-sm font-semibold text-gray-900">
                      {app.applicant_name}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600 font-medium">
                  {app.job_position}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600 font-medium">
                  {app.applicant_phone}
                </td>
                <td className="px-6 py-4 text-sm text-gray-600 font-medium truncate">
                  {app.applicant_email}
                </td>
                <td className="px-6 py-4 text-center">
                  <div
                    className={`inline-block px-3 py-1.5 rounded-full text-xs font-bold ${getStatusColor(
                      app.status
                    )}`}
                  >
                    {getStatusDisplay(app.status)}
                  </div>
                </td>
                <td className="px-6 py-4 text-center">
                  <div className="flex justify-center gap-1.5">
                    <button
                      onClick={() => onOpenApplicationModal(app)}
                      className="px-3 py-1.5 text-xs bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg shadow hover:shadow-lg hover:scale-105 transition font-bold"
                    >
                      {t("Details", "تفاصيل")}
                    </button>
                    <button
                      onClick={() => handleAccept(app)}
                      className="px-3 py-1.5 text-xs bg-gradient-to-r from-green-400 to-green-600 text-white rounded-lg shadow hover:shadow-lg hover:scale-105 transition font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={normalizeStatus(app.status) === "مقبول"}
                    >
                      {t("Accept", "قبول")}
                    </button>
                    <button
                      onClick={() => handleReject(app)}
                      className="px-3 py-1.5 text-xs bg-gradient-to-r from-red-400 to-red-600 text-white rounded-lg shadow hover:shadow-lg hover:scale-105 transition font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={normalizeStatus(app.status) === "مرفوض"}
                    >
                      {t("Reject", "رفض")}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {filteredApplications.length > 0 && (
        <div className="hidden md:flex items-center justify-between bg-white p-4 rounded-xl shadow-sm">
          <div className="text-sm text-gray-600 font-medium">
            {t("Showing", "عرض")}{" "}
            <span className="font-bold">{startIndex + 1}</span> {t("to", "إلى")}{" "}
            <span className="font-bold">
              {Math.min(startIndex + rowsPerPage, filteredApplications.length)}
            </span>{" "}
            {t("of", "من")}{" "}
            <span className="font-bold">{filteredApplications.length}</span>{" "}
            {t("results", "نتائج")}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-8 h-8 rounded-lg font-semibold transition ${
                      currentPage === page
                        ? "bg-blue-600 text-white"
                        : "border border-gray-300 hover:bg-gray-100"
                    }`}
                  >
                    {page}
                  </button>
                )
              )}
            </div>
            <button
              onClick={() =>
                setCurrentPage(Math.min(totalPages, currentPage + 1))
              }
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg border border-gray-300 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Mobile Card View (improved, borderless, avatar, modern buttons) */}
      <div className="md:hidden space-y-3">
        {filteredApplications.map((app) => (
          <div
            key={app.id}
            className="bg-white p-4 rounded-xl shadow-sm transition transform hover:-translate-y-1 hover:shadow-md"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold text-sm">
                {getInitials(app.applicant_name)}
              </div>
              <div>
                <h4 className="font-bold text-gray-900">
                  {app.applicant_name}
                </h4>
                <div className="text-sm text-gray-600">{app.job_position}</div>
              </div>
              <div
                className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                  app.status
                )}`}
              >
                {getStatusDisplay(app.status)}
              </div>
            </div>

            <div className="space-y-2 mb-3 text-sm">
              <div className="flex items-center text-gray-600">
                <span className="font-semibold text-gray-700 w-20">
                  {t("Phone", "الهاتف")}:
                </span>
                <span>{app.applicant_phone}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <span className="font-semibold text-gray-700 w-20">
                  {t("Email", "البريد")}:
                </span>
                <span className="break-all">{app.applicant_email}</span>
              </div>
            </div>

            <div className="flex gap-2 pt-3">
              <button
                onClick={() => onOpenApplicationModal(app)}
                className="flex-1 px-3 py-2 text-sm bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg shadow hover:scale-105 transition font-semibold"
              >
                {t("Details", "تفاصيل")}
              </button>
              <button
                onClick={() => handleAccept(app)}
                className="flex-1 px-3 py-2 text-sm bg-gradient-to-r from-green-400 to-green-600 text-white rounded-lg shadow hover:scale-105 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={normalizeStatus(app.status) === "مقبول"}
              >
                {t("Accept", "قبول")}
              </button>
              <button
                onClick={() => handleReject(app)}
                className="flex-1 px-3 py-2 text-sm bg-gradient-to-r from-red-400 to-red-600 text-white rounded-lg shadow hover:scale-105 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={normalizeStatus(app.status) === "مرفوض"}
              >
                {t("Reject", "رفض")}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredApplications.length === 0 && (
        <div className="bg-white p-8 rounded-xl border shadow-sm text-center">
          <p className="text-gray-500 text-sm">
            {t("No applications found", "لا توجد طلبات توظيف")}
          </p>
        </div>
      )}

      {/* Custom Alert Dialog */}
      {alertState.show && (
        <div className="fixed inset-0  bg-opacity-10 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-gray-300 rounded-2xl shadow-2xl max-w-sm w-full p-6 animate-in ">
            {/* Alert Header */}
            <div
              className={`flex items-center gap-3 mb-4 ${
                alertState.type === "accept" ? "text-green-600" : "text-red-600"
              }`}
            >
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  alertState.type === "accept" ? "bg-green-100" : "bg-red-100"
                }`}
              >
                {alertState.type === "accept" ? (
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4"
                    />
                  </svg>
                ) : (
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                )}
              </div>
              <h3 className="font-bold text-lg">
                {alertState.type === "accept"
                  ? t("Accept Application", "قبول الطلب")
                  : t("Reject Application", "رفض الطلب")}
              </h3>
            </div>

            {/* Alert Message */}
            <p className="text-gray-800 text-center mb-6">
              {alertState.type === "accept"
                ? t(
                    `Are you sure you want to accept ${alertState.app.applicant_name}?`,
                    `هل أنت متأكد من قبول ${alertState.app.applicant_name}؟`
                  )
                : t(
                    `Are you sure you want to reject ${alertState.app.applicant_name}?`,
                    `هل أنت متأكد من رفض ${alertState.app.applicant_name}؟`
                  )}
            </p>

            {/* Alert Actions */}
            <div className="flex gap-3">
              <button
                onClick={cancelAction}
                className="flex-1 px-4 py-2.5 rounded-lg border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 transition"
              >
                {t("Cancel", "إلغاء")}
              </button>
              <button
                onClick={confirmAction}
                className={`flex-1 px-4 py-2.5 rounded-lg text-white font-semibold transition ${
                  alertState.type === "accept"
                    ? "bg-gradient-to-r from-green-400 to-green-600 hover:shadow-lg"
                    : "bg-gradient-to-r from-red-400 to-red-600 hover:shadow-lg"
                }`}
              >
                {alertState.type === "accept"
                  ? t("Accept", "قبول")
                  : t("Reject", "رفض")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
