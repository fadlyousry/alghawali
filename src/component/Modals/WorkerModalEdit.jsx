import React from "react";
import { X } from "lucide-react";

export function WorkerModalEdit({
  form,
  setForm,
  onClose,
  onSubmit,
  t,
  darkMode,
}) {
  if (!form) return null;

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const bgClass = darkMode
    ? "bg-gray-800 text-gray-100"
    : "bg-white text-gray-800";
  const borderClass = darkMode ? "border-gray-600" : "border-gray-300";
  const hoverBgClass = darkMode ? "hover:bg-gray-700" : "hover:bg-gray-100";

  const fields = [
    { key: "name", label: t("Name", "الاسم"), required: true },
    { key: "nationality", label: t("Nationality", "الجنسية") },
    { key: "age", label: t("Age", "العمر") },
    { key: "specialty", label: t("Specialty", "التخصص") },
    { key: "experience", label: t("Experience (years)", "الخبرة (سنوات)") },
    { key: "salary", label: t("Salary", "الراتب") },
    { key: "phone", label: t("Phone", "الهاتف") },
    { key: "email", label: t("Email", "الايميل") },
    { key: "rating", label: t("Rating", "التقييم") },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm p-2">
      <div
        className={`w-full max-w-md md:max-w-2xl rounded-2xl shadow-2xl px-4 md:px-8 py-4 md:py-8 transition transform ${bgClass} max-h-[90vh] overflow-y-auto`}
      >
        {/* Header */}
        <div
          className={`flex justify-between items-center border-b pb-2 mb-4 md:pb-3 md:mb-6 ${
            darkMode ? "border-gray-700" : "border-gray-200"
          }`}
        >
          <h3 className="text-xl md:text-2xl font-semibold">
            {t("Edit", "تعديل")}
          </h3>
          <button
            onClick={onClose}
            className={`p-2 rounded-full transition ${hoverBgClass}`}
          >
            <X
              size={20}
              className={darkMode ? "text-gray-300" : "text-gray-600"}
            />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={onSubmit}
          className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4"
        >
          {fields.map(({ key, label, required }) => (
            <div key={key} className="flex flex-col">
              <label
                className={`mb-1 text-sm md:text-base font-medium ${
                  darkMode ? "text-gray-200" : "text-gray-700"
                }`}
              >
                {label}
              </label>
              <input
                required={required}
                value={form[key]}
                onChange={(e) => handleChange(key, e.target.value)}
                className={`w-full px-3 py-2 md:px-4 md:py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${borderClass} ${
                  darkMode
                    ? "bg-gray-700 text-gray-100"
                    : "bg-white text-gray-800"
                }`}
              />
            </div>
          ))}

          {/* Status Select */}
          <div className="flex flex-col">
            <label
              className={`mb-1 text-sm md:text-base font-medium ${
                darkMode ? "text-gray-200" : "text-gray-700"
              }`}
            >
              {t("Status", "الحالة")}
            </label>
            <select
              value={form.status}
              onChange={(e) => handleChange("status", e.target.value)}
              className={`w-full px-3 py-2 md:px-4 md:py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${borderClass} ${
                darkMode
                  ? "bg-gray-700 text-gray-100"
                  : "bg-white text-gray-800"
              }`}
            >
              <option value="متاحة">{t("Available", "متاحة")}</option>
              <option value="محجوزة">{t("Reserved", "محجوزة")}</option>
              <option value="نشط">{t("Active", "نشط")}</option>
            </select>
          </div>

          {/* Buttons */}
          <div className="col-span-full flex flex-row gap-3 mt-4">
            <button
              type="button"
              onClick={onClose}
              className={`flex-1 px-4 py-2 border rounded-lg transition ${borderClass} ${hoverBgClass}`}
            >
              {t("Cancel", "إلغاء")}
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-xl shadow-md gap-2 hover:from-blue-600 hover:to-indigo-600 transition duration-200"
            >
              {t("Save", "حفظ")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
