import React from "react";
import {
  Users,
  UserCheck,
  Briefcase,
  FileText,
  UserX,
  TrendingUp,
  CheckCircle,
  Loader,
} from "lucide-react";

export function Statistics({
  workers,
  serviceRequests,
  jobApplications,
  t,
}) {
  const totalWorkers = workers.length;
  const availableWorkers = workers.filter((w) => w.status === "متاحة").length;
  const bookedWorkers = workers.filter((w) => w.status === "محجوزة").length;

  const inProgressRequests = serviceRequests.filter(
    (s) => s.status === "in_progress"
  ).length;

  const completedRequests = serviceRequests.filter(
    (s) => s.status === "completed"
  ).length;

  const availabilityPercentage =
    totalWorkers > 0 ? Math.round((availableWorkers / totalWorkers) * 100) : 0;

  const stats = [
    {
      label: t("Total workers", "إجمالي العاملات"),
      value: totalWorkers,
      icon: Users,
      color: "bg-blue-500",
    },
    {
      label: t("Available workers", "العاملات المتاحة"),
      value: availableWorkers,
      icon: UserCheck,
      color: "bg-green-500",
    },
    {
      label: t("Booked workers", "العاملات المحجوزة"),
      value: bookedWorkers,
      icon: UserX,
      color: "bg-red-500",
    },
    {
      label: t("Availability %", "نسبة التوفر"),
      value: `${availabilityPercentage}%`,
      icon: TrendingUp,
      color: "bg-teal-500",
    },
    {
      label: t("Service requests", "طلبات الخدمات"),
      value: serviceRequests.length,
      icon: Briefcase,
      color: "bg-purple-500",
    },
    {
      label: t("In progress", "قيد التنفيذ"),
      value: inProgressRequests,
      icon: Loader,
      color: "bg-yellow-500",
    },
    {
      label: t("Completed", "المكتملة"),
      value: completedRequests,
      icon: CheckCircle,
      color: "bg-green-600",
    },
    {
      label: t("Job applications", "طلبات التوظيف"),
      value: jobApplications.length,
      icon: FileText,
      color: "bg-orange-500",
    },
  ];

  return (
<div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
  {stats.map((stat, idx) => {
    const IconComponent = stat.icon;
    return (
      <div
        key={idx}
        className="
          bg-white rounded-2xl p-4 sm:p-5 shadow-md 
          border border-gray-100 
          transition-all duration-300 
          transform hover:-translate-y-1 hover:shadow-lg 
          animate-slideUp
        "
        style={{ animationDelay: `${idx * 0.08}s` }}
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs sm:text-sm text-gray-500">{stat.label}</div>
            <div className="text-xl sm:text-2xl font-bold mt-1">
              {stat.value}
            </div>
          </div>
          <div className={`${stat.color} p-3 sm:p-4 rounded-xl text-white shadow-md`}>
            <IconComponent size={20} sm={26} />
          </div>
        </div>
      </div>
    );
  })}
  
</div>

  );
}
