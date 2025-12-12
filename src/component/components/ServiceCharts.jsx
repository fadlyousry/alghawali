import React, { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

export function ServiceCharts({ serviceRequests, t }) {
  // حساب أكثر الخدمات المطلوبة
  const topServices = useMemo(() => {
    if (!serviceRequests || serviceRequests.length === 0) {
      return [];
    }

    const serviceMap = {};
    serviceRequests.forEach((req) => {
      const service = req.service_type || "غير محدد";
      serviceMap[service] = (serviceMap[service] || 0) + 1;
    });

    return Object.entries(serviceMap)
      .map(([name, count]) => ({
        name,
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6); // أعلى 6 خدمات
  }, [serviceRequests]);

  // الألوان
  const COLORS = [
    "#3b82f6", // أزرق
    "#10b981", // أخضر
    "#f59e0b", // برتقالي
    "#ef4444", // أحمر
    "#8b5cf6", // بنفسجي
    "#ec4899", // وردي
  ];

  return (
    <div className="space-y-4">
      {/* رسم بياني عمودي للخدمات */}
      {topServices.length > 0 ? (
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-200">
          <h4 className="text-sm font-bold text-gray-700 mb-3">
            {t("Top Services", "أكثر الخدمات طلباً")}
          </h4>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={topServices}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e7ff" />
              <XAxis 
                dataKey="name" 
                tick={{ fontSize: 12 }}
                angle={45}
                textAnchor="end"
                height={60}
              />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip 
                contentStyle={{
                  backgroundColor: "#fff",
                  border: "1px solid #3b82f6",
                  borderRadius: "8px",
                }}
                formatter={(value) => [value, t("Requests", "الطلبات")]}
              />
              <Bar 
                dataKey="count" 
                fill="#3b82f6"
                radius={[8, 8, 0, 0]}
                name={t("Requests", "الطلبات")}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 text-center">
          <p className="text-sm text-gray-400">
            {t("No services data", "لا توجد بيانات خدمات")}
          </p>
        </div>
      )}

      {/* إحصائيات سريعة */}
      {topServices.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          {topServices.slice(0, 4).map((service, idx) => (
            <div
              key={idx}
              className="bg-white p-3 rounded-lg border border-gray-200 flex items-center space-x-2 rtl:space-x-reverse hover:shadow-md transition"
            >
              <div
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: COLORS[idx] }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-600 truncate">
                  {service.name}
                </p>
                <p className="text-sm font-bold text-gray-800">
                  {service.count}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
