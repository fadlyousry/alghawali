import { useState, useCallback, useEffect } from "react";
import { supabase } from "../../supabaseClient";

export function useServices() {
  const [serviceRequests, setServiceRequests] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchServiceRequests = useCallback(async () => {
    try {
      setLoading(true);
      const tables = [
        { name: "cleaning_requests", detailsField: "additional_notes" },
        { name: "service_cleaning_requests", detailsField: "service_details" },
        { name: "service_requests", detailsField: "service_details" },
      ];
      let all = [];
      for (const t of tables) {
        const res = await supabase
          .from(t.name)
          .select("*")
          .order("created_at", { ascending: false });
        if (res.error) console.error("fetchServiceRequests:", t.name, res.error);
        else {
          const normalized = (res.data || []).map((r) => ({
            ...r,
            source_table: t.name,
            _details_field: t.detailsField,
          }));
          all = [...all, ...normalized];
        }
      }
      all.sort((a, b) => {
        const da = a.created_at ? new Date(a.created_at).getTime() : 0;
        const db = b.created_at ? new Date(b.created_at).getTime() : 0;
        return db - da;
      });
      setServiceRequests(all);
    } catch (err) {
      console.error("fetchServiceRequests catch:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Setup Real Time subscriptions
  useEffect(() => {
    const tables = [
      { name: "cleaning_requests", detailsField: "additional_notes" },
      { name: "service_cleaning_requests", detailsField: "service_details" },
      { name: "service_requests", detailsField: "service_details" },
    ];

    const subscriptions = tables.map((t) =>
      supabase
        .channel(`public:${t.name}`)
        .on("postgres_changes", { event: "*", schema: "public", table: t.name }, () => {
          // Refetch all service requests when any change occurs
          fetchServiceRequests();
        })
        .subscribe()
    );

    return () => {
      subscriptions.forEach((sub) => {
        if (sub) supabase.removeChannel(sub);
      });
    };
  }, [fetchServiceRequests]);

  const updateServiceRequestStatus = useCallback(async (table, id, newStatus) => {
    const { error } = await supabase
      .from(table)
      .update({ status: newStatus })
      .eq("id", id);
    if (error) {
      console.error("updateServiceRequestStatus error:", error);
      throw error;
    }
    await fetchServiceRequests();
  }, [fetchServiceRequests]);

  const assignWorkerToRequest = useCallback(async (table, id, worker) => {
    try {
      if (!worker) {
        throw new Error("Worker not selected");
      }
      const detailsField = table === "cleaning_requests" ? "additional_notes" : "service_details";
      const { data, error } = await supabase
        .from(table)
        .select(detailsField)
        .eq("id", id)
        .single();
      if (error) throw error;

      let currentDetails = data ? data[detailsField] : null;
      let detailsObj = {};
      try {
        detailsObj = currentDetails ? JSON.parse(currentDetails) : {};
      } catch (e) {
        detailsObj = { raw_text: currentDetails || "" };
      }

      detailsObj._assigned_worker = {
        id: worker.id,
        name: worker.name,
        phone: worker.phone || null,
        email: worker.email || null,
        assigned_at: new Date().toISOString(),
      };

      const updatePayload = {};
      updatePayload[detailsField] = JSON.stringify(detailsObj);

      const { error: updErr } = await supabase
        .from(table)
        .update(updatePayload)
        .eq("id", id);
      if (updErr) throw updErr;

      await fetchServiceRequests();
    } catch (err) {
      console.error("assignWorkerToRequest error:", err);
      throw err;
    }
  }, [fetchServiceRequests]);

  return {
    serviceRequests,
    loading,
    fetchServiceRequests,
    updateServiceRequestStatus,
    assignWorkerToRequest,
  };
}
