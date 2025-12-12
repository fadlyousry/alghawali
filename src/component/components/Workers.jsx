

import React, { useMemo } from "react"; 
import { Plus, Search, Edit2, Trash2, Filter } from "lucide-react";

export function Workers({
    allWorkers, 
    searchTerm,
    setSearchTerm,
    filterStatus, 
    setFilterStatus, 
    onAddClick,
    onEditClick,
    onDeleteClick,
    getStatusColor,
    t,
    tr,
}) {
    // 💡 وظيفة مساعدة للحصول على الأحرف الأولى (Avatar)
    const getInitials = (name) => {
        if (!name) return "--";
        return name
            .split(" ")
            .map((n) => n[0])
            .slice(0, 2)
            .join("")
            .toUpperCase();
    };


const filteredWorkers = useMemo(() => {
    if (!allWorkers) return [];

    let currentWorkers = allWorkers;

    // 1. فلترة حسب الحالة (Status Filter)
    if (filterStatus) {
        currentWorkers = currentWorkers.filter(w => w.status === filterStatus);
    }

    // 2. البحث حسب النص (Search Term Filter)
    if (searchTerm) {
        const searchLower = searchTerm.toLowerCase().trim();
        currentWorkers = currentWorkers.filter(w => {
            // التحقق من وجود القيم قبل استخدام .toLowerCase()
            const name = w.name || "";
            const nationality = w.nationality || "";
            const specialty = w.specialty || "";
            
            return (
                name.toLowerCase().includes(searchLower) ||
                nationality.toLowerCase().includes(searchLower) ||
                specialty.toLowerCase().includes(searchLower)
            );
        });
    }

    return currentWorkers;
}, [allWorkers, searchTerm, filterStatus]); // التبعيات
    // قائمة الحالات المتاحة للفلترة
    const statusOptions = [
        { value: "", label: t("All Statuses", "جميع الحالات") },
        { value: "متاحة", label: "متاحة" },
        { value: "محجوزة", label: "محجوزة" },
    ];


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
                            "Search by name, nationality, specialty...",
                            "بحث بالاسم، الجنسية، التخصص..."
                        )}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-2 py-1 bg-transparent focus:outline-none text-sm"
                    />
                </div>

                {/* Filter Box - Desktop shows box, Mobile shows icon only */}
                <div className="hidden md:flex bg-green-50 px-4 py-2 rounded-xl shadow-md flex items-center gap-2 flex-shrink-0">
                    <Filter size={18} className="text-green-500" />
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="px-2 py-1 bg-transparent focus:outline-none text-sm"
                    >
                        {statusOptions.map(option => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Mobile Filter Icon - Shows only icon, dropdown hidden */}
                <div className="md:hidden relative">
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    >
                        {statusOptions.map(option => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                    <div className="bg-green-50 px-4 py-2 rounded-xl shadow-md flex items-center pointer-events-none">
                        <Filter size={18} className="text-green-500" />
                    </div>
                </div>

                {/* Add Worker Button */}
                <button
                    onClick={onAddClick}
                    className="px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-xl shadow-md flex items-center gap-2 hover:from-blue-600 hover:to-indigo-600 transition duration-200 flex-shrink-0"
                >
                    <Plus size={16} /> {tr("addWorker")}
                </button>
            </div>

            {/* Desktop table - يستخدم filteredWorkers الجديدة */}
            <div className="hidden md:block bg-white rounded-xl shadow-lg overflow-x-auto">
                {filteredWorkers.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                        <p>{t("No workers found", "لا توجد عاملات")}</p>
                    </div>
                ) : (
                    <table className="w-full">
                        <thead className="bg-blue-50 border-b border-gray-200">
                            {/* ... جدول الرؤوس ... */}
                            <tr className="text-sm text-gray-800">
                                <th className="px-6 py-4 text-right font-bold whitespace-nowrap">{t("Worker/Contact", "العامل")}</th>
                                <th className="px-6 py-4 text-right font-bold whitespace-nowrap">{t("Specialty", "التخصص")}</th>
                                <th className="px-6 py-4 text-right font-bold whitespace-nowrap">{t("Nationality", "الجنسية")}</th>
                                <th className="px-6 py-4 text-center font-bold whitespace-nowrap">{t("Age/Exp", "العمر/الخبرة")}</th>
                                <th className="px-6 py-4 text-right font-bold whitespace-nowrap">{t("Salary/Rating", "الراتب/التقييم")}</th>
                                <th className="px-6 py-4 text-center font-bold whitespace-nowrap">{t("Status", "الحالة")}</th>
                                <th className="px-6 py-4 text-center font-bold whitespace-nowrap">{t("Actions", "الإجراءات")}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {filteredWorkers.map((w) => (
                                <tr key={w.id} className="hover:bg-blue-50 transition-all duration-200">
                                    {/* ... محتوى الصفوف ... */}
                                    <td className="px-6 py-4 align-middle">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                                                {getInitials(w.name)}
                                            </div>
                                            <div>
                                                <div className="text-sm font-semibold text-gray-900">{w.name}</div>
                                                <div className="text-xs text-gray-500 truncate max-w-xs">{w.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    
                                    <td className="px-6 py-4 text-sm text-gray-600 font-medium">{w.specialty || "-"}</td>
                                    <td className="px-6 py-4 text-sm text-gray-600 font-medium">{w.nationality}</td>
                                    <td className="px-6 py-4 text-center text-sm text-gray-600 font-medium">
                                        {w.age ?? "-"} / {w.experience ?? "-"}
                                    </td>
                                    <td className="px-6 py-4 text-right text-sm text-gray-600 font-medium">
                                        <div>{w.salary ? `$${w.salary}` : "-"}</div>
                                        <div className="text-xs text-gray-500">التقييم: {w.rating ?? "-"}</div>
                                    </td>
                                    
                                    <td className="px-6 py-4 text-center">
                                        <span
                                            className={`inline-block px-3 py-1.5 rounded-full text-xs font-bold ${getStatusColor(
                                                w.status
                                            )}`}
                                        >
                                            {w.status}
                                        </span>
                                    </td>
                                    
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex justify-center gap-1.5">
                                            <button
                                                onClick={() => onEditClick(w)}
                                                className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition"
                                                title={t("Edit", "تعديل")}
                                            >
                                                <Edit2 size={18} />
                                            </button>
                                            <button
                                                onClick={() => onDeleteClick(w)}
                                                className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition"
                                                title={t("Delete", "حذف")}
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>


            {/* Mobile cards - يستخدم filteredWorkers الجديدة */}
            <div className="md:hidden">
                {filteredWorkers.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                        <p>{t("No workers found", "لا توجد عاملات")}</p>
                    </div>
                ) : (
                    <div className="grid gap-3">
                        {filteredWorkers.map((w) => (
                             <div
                                key={w.id}
                                className="bg-white border rounded-xl p-4 shadow-sm transition transform hover:-translate-y-1 hover:shadow-md"
                            >
                                {/* ... محتوى البطاقة ... */}
                                <div className="flex justify-between items-start mb-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-400 to-indigo-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                                            {getInitials(w.name)}
                                        </div>
                                        
                                        <div>
                                            <h4 className="font-bold text-gray-900">{w.name}</h4>
                                            <div className="text-sm text-gray-600">{w.specialty || "-"}</div>
                                            <div className="text-xs text-gray-400 mt-1">{w.nationality} • {w.age ?? "-"}</div>
                                        </div>
                                    </div>
                                    
                                    <div className="text-right flex flex-col items-end">
                                        <div
                                            className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                                                w.status
                                            )}`}
                                        >
                                            {w.status}
                                        </div>
                                        <div className="mt-2 text-sm font-semibold">
                                            {w.salary ? `$${w.salary}` : "-"}
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="space-y-1 mb-4 text-sm">
                                    <div className="flex items-center text-gray-600">
                                        <span className="font-semibold text-gray-700 w-16">{t("Email", "البريد")}:</span>
                                        <span className="break-all">{w.email || "-"}</span>
                                    </div>
                                </div>

                                <div className="flex gap-2 pt-3 border-t border-gray-100">
                                    <button
                                        onClick={() => onEditClick(w)}
                                        className="flex-1 px-3 py-2 text-sm bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg shadow hover:scale-105 transition font-semibold"
                                    >
                                        {t("Edit", "تعديل")}
                                    </button>
                                    <button
                                        onClick={() => onDeleteClick(w)}
                                        className="flex-1 px-3 py-2 text-sm bg-gradient-to-r from-red-500 to-red-700 text-white rounded-lg shadow hover:scale-105 transition font-semibold"
                                    >
                                        {t("Delete", "حذف")}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}