import React from "react";
import { X, User, Briefcase, Mail, Phone } from "lucide-react";

export function ApplicationModal({
  application,
  onClose,
  onReject,
  onAccept,
  t,
  getStatusColor,
}) {
  if (!application) return null;

  // Helper function to normalize status for checking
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

  // Handle accept with confirmation
  const handleAccept = () => {
    const confirmed = window.confirm(
      t(
        `Are you sure you want to accept ${application.applicant_name}?`,
        `هل أنت متأكد من قبول ${application.applicant_name}؟`
      )
    );
    if (confirmed) {
      onAccept(application);
    }
  };

  // Handle reject with confirmation
  const handleReject = () => {
    const confirmed = window.confirm(
      t(
        `Are you sure you want to reject ${application.applicant_name}?`,
        `هل أنت متأكد من رفض ${application.applicant_name}؟`
      )
    );
    if (confirmed) {
      onReject(application);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-2xl bg-white rounded-xl shadow-lg overflow-auto max-h-[90vh] p-6 transition transform">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-xl font-bold">{application.applicant_name}</h3>
            <p className="text-sm text-gray-500">{application.job_position}</p>
          </div>
          <div className="flex items-center gap-2">
            <div
              className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(
                application.status
              )}`}
            >
              {application.status}
            </div>
            <button onClick={onClose} className="p-2 rounded hover:bg-gray-100">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <p>
            <strong>{t("Phone", "الهاتف")}:</strong> {application.applicant_phone}
          </p>
          <p>
            <strong>{t("Email", "الايميل")}:</strong> {application.applicant_email}
          </p>
          <p>
            <strong>{t("Experience", "الخبرة")}:</strong>{" "}
            {application.experience || "-"}
          </p>
          <p>
            <strong>{t("Education", "المؤهل")}:</strong>{" "}
            {application.education || "-"}
          </p>
          <p>
            <strong>{t("Cover letter", "خطاب التعريف")}:</strong>
          </p>
          <div className="p-3 bg-gray-50 rounded text-sm whitespace-pre-wrap">
            {application.cover_letter || "-"}
          </div>
          {application.cv_file_name && (
            <p>
              <strong>CV:</strong> {application.cv_file_name}
            </p>
          )}
        </div>

        <div className="mt-4 flex gap-2 justify-end">
          {normalizeStatus(application.status) === "مرفوض" ? null : (
            <button
              onClick={handleReject}
              className="px-3 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition"
            >
              {t("Reject", "رفض")}
            </button>
          )}
          {normalizeStatus(application.status) === "مقبول" ? null : (
            <button
              onClick={handleAccept}
              className="px-3 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition"
            >
              {t("Accept", "قبول")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
