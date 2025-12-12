import React from "react";
import { Search, Plus, Menu } from "lucide-react";

export function Header({
  activeSection,
  lang,
  setLang,
  setMobileSidebarOpen,
  searchTerm,
  setSearchTerm,
  t,
  tr,
}) {
  const sectionLabels = {
    home: tr("home"),
    workers: tr("workers"),
    services: tr("services"),
    applications: tr("applications"),
    settings: tr("settings"),
  };

  const sectionLabel =
    sectionLabels[activeSection] || activeSection;

  return (
    <header className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-10">
      <div className="px-4 md:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="md:hidden p-2 rounded hover:bg-gray-100"
          >
            <Menu size={20} />
          </button>

          <div>
            <h1 className="text-xl font-bold text-slate-800">
              {sectionLabel}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {t("Welcome to the dashboard", "مرحباً بك في لوحة التحكم")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Search يظهر فقط في صفحة الخدمات */}
          {activeSection === "services" && (
            <div className="hidden sm:flex items-center gap-2 bg-gray-100 rounded-full px-3 py-1">
              <Search size={16} className="text-gray-500" />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t("Search...", "بحث...")}
                className="bg-transparent outline-none text-sm"
              />
            </div>
          )}

          {/* زر تغيير اللغة */}
          <button
            onClick={() => setLang((l) => (l === "ar" ? "en" : "ar"))}
            className="
              px-3 py-2 border border-gray-300 rounded-full
              text-sm font-medium
              hover:bg-gray-200 transition-colors
              flex items-center gap-1
            "
          >
            {lang === "ar" ? "EN" : "عربي"}
          </button>
        </div>
      </div>

      {/* Search للموبايل (في صفحة الخدمات فقط) */}
      {activeSection === "services" && (
        <div className="sm:hidden px-4 pb-3">
          <div className="flex items-center gap-2 bg-gray-100 rounded-full px-3 py-2">
            <Search size={16} className="text-gray-500" />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t("Search...", "بحث...")}
              className="bg-transparent outline-none text-sm w-full"
            />
          </div>
        </div>
      )}
    </header>
  );
}
