import React from "react";
import {
  Users,
  Home,
  Settings,
  LogOut,
  Briefcase,
  FileText,
  X,
  Menu,
} from "lucide-react";

export function Sidebar({
  activeSection,
  setActiveSection,
  sidebarOpen,
  setSidebarOpen,
  mobileSidebarOpen,
  setMobileSidebarOpen,
  rtl,
  MenuItems,
}) {
  // أيقونات مختلفة لكل عنصر
  const iconsMap = {
    home: Home,
    workers: Users,
    services: Briefcase,
    applications: FileText,
    settings: Settings,
  };

  return (
    <>
      {/* MOBILE SIDEBAR */}
      <div
        className={`fixed inset-0 z-40 transition-all ${
          mobileSidebarOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        <div
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          onClick={() => setMobileSidebarOpen(false)}
        />
        <aside
          className={`absolute top-0 h-full w-72 bg-gradient-to-b from-slate-900 to-slate-800 text-white p-4 shadow-2xl transform transition-transform ${
            rtl
              ? mobileSidebarOpen
                ? "translate-x-0 right-0 rounded-tl-3xl rounded-bl-3xl"
                : "translate-x-full right-0 rounded-tl-3xl rounded-bl-3xl"
              : mobileSidebarOpen
              ? "translate-x-0 left-0 rounded-tr-3xl rounded-br-3xl"
              : "translate-x-[-100%] left-0 rounded-tr-3xl rounded-br-3xl"
          } flex flex-col justify-between`}
        >
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold">إدارة العمالة</h2>
                <p className="text-xs text-slate-300">لوحة التحكم</p>
              </div>
              <button
                onClick={() => setMobileSidebarOpen(false)}
                className="p-2 rounded hover:bg-slate-700/40 transition-all"
              >
                <X size={20} />
              </button>
            </div>

            <nav className="space-y-3">
              {MenuItems.map((item) => {
                const IconComponent = iconsMap[item.id] || Users;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveSection(item.id);
                      setMobileSidebarOpen(false); // إغلاق شريط الجوال عند الاختيار
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 mb-3 rounded-xl transition-all duration-300 relative ${
                      activeSection === item.id
                        ? "bg-gradient-to-r from-cyan-500 to-blue-500 shadow-2xl"
                        : "hover:bg-slate-700/50"
                    } ${rtl ? "flex-row-reverse" : "flex-row"}`}
                  >
                    <IconComponent size={20} className="text-white" />
                    <span
                      className={`flex-1 font-medium ${
                        rtl ? "text-right" : "text-left"
                      }`}
                    >
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          <button className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-full bg-red-600 shadow-lg hover:scale-105 transition-transform">
            <LogOut size={18} />
            <span>تسجيل الخروج</span>
          </button>
        </aside>
      </div>

      {/* DESKTOP SIDEBAR */}
      <aside
        className={`hidden md:flex flex-col fixed top-0 h-full z-20 transition-all ${
          rtl ? `right-0` : `left-0`
        } ${
          sidebarOpen ? "w-72" : "w-20"
        } bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white shadow-2xl border-r border-slate-700/40`}
      >
        <div className="p-6 flex justify-between items-center border-b border-slate-700/40">
          {sidebarOpen && (
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center shadow-2xl transform -translate-y-1">
                  <Users size={24} className="text-white" />
                </div>
                <div className="absolute -bottom-1 -left-1 w-4 h-4 bg-green-500 rounded-full border-2 border-slate-900" />
              </div>
              <div className="flex flex-col">
                <h2 className="text-lg font-bold text-white">إدارة العمالة</h2>
                <p className="text-xs text-slate-300">لوحة التحكم</p>
              </div>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen((s) => !s)}
            // محاذاة زر القائمة (Menu/X) إلى اليمين في وضع RTL عندما تكون القائمة مصغرة
            className={`w-10 h-10 flex items-center justify-center bg-slate-700/50 hover:bg-slate-600 rounded-lg shadow-lg transition-all duration-200 ${
                !sidebarOpen && rtl ? 'ms-auto' : ''
            }`}
          >
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        <nav className="mt-6 px-3 flex-1 overflow-auto">
          {MenuItems.map((item) => {
            const IconComponent = iconsMap[item.id] || Users;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-3 py-3 mb-3 rounded-xl transition-all duration-300 relative ${
                  activeSection === item.id
                    ? "bg-gradient-to-r from-cyan-500 to-blue-500 shadow-2xl"
                    : "hover:bg-slate-700/50"
                } ${rtl ? "flex-row-reverse" : "flex-row"} 
                ${
                  sidebarOpen
                    ? "px-4" 
                    : "justify-center" // توسيط الأيقونة عند تصغير الشريط
                }`}
              >
                <IconComponent size={20} className="text-white" />
                {sidebarOpen && (
                  <span
                    className={`flex-1 font-medium ${
                      rtl ? "text-right" : "text-left"
                    }`}
                  >
                    {item.label}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-4 w-full px-4">
          <button 
            className={`w-full px-4 py-3 rounded-full bg-red-600 shadow-lg hover:scale-105 transition-transform ${
                sidebarOpen 
                    ? 'flex items-center justify-center gap-2' // عند الفتح
                    : 'flex items-center justify-center' // عند التصغير
            }`}
          >
            <LogOut size={18} />
            {sidebarOpen && <span>{rtl ? "تسجيل الخروج" : "Logout"}</span>}
          </button>
        </div>
      </aside>
    </>
  );
}