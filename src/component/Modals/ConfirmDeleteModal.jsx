import React from "react";
import { AlertTriangle } from "lucide-react";

export function ConfirmDeleteModal({
  message,
  onConfirm,
  onCancel,
  t,
}) {
  if (!message) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center gap-3 mb-4">
          <AlertTriangle size={24} className="text-red-500" />
          <h3 className="text-lg font-bold">{t("Confirm delete", "تأكيد الحذف")}</h3>
        </div>
        <p className="mt-2 text-gray-700">
          {message}
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="px-4 py-2 border rounded hover:bg-gray-100"
          >
            {t("Cancel", "إلغاء")}
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
          >
            {t("Delete", "حذف")}
          </button>
        </div>
      </div>
    </div>
  );
}
