import { useState, useCallback } from "react";
import { supabase } from "../../supabaseClient";

export function useApplications() {
  const [jobApplications, setJobApplications] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchJobApplications = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("job_applications")
      .select("*")
      .order("applied_at", { ascending: false });
    if (error) console.error("fetchJobApplications:", error);
    else setJobApplications(data || []);
    setLoading(false);
  }, []);

  const acceptJobApplication = useCallback(async (app, onNewWorker) => {
    try {
      const payload = {
        name: app.applicant_name,
        nationality: "غير محددة", // Default nationality since it's required
        phone: app.applicant_phone,
        email: app.applicant_email,
        specialty: app.job_position || null,
        experience: app.experience
          ? isNaN(Number(app.experience))
            ? null
            : parseInt(app.experience, 10)
          : null,
        status: "متاحة",
        rating: null,
      };

      const { error: insertError } = await supabase
        .from("workers")
        .insert([payload]);
      if (insertError) throw insertError;

      const { error: updErr } = await supabase
        .from("job_applications")
        .update({ status: "مقبول" })
        .eq("id", app.id);
      if (updErr) throw updErr;

      await fetchJobApplications();
      if (onNewWorker) onNewWorker();
    } catch (err) {
      console.error("acceptJobApplication error:", err);
      throw err;
    }
  }, [fetchJobApplications]);

  const rejectJobApplication = useCallback(async (app) => {
    const { error } = await supabase
      .from("job_applications")
      .update({ status: "مرفوض" })
      .eq("id", app.id);
    if (error) {
      console.error("rejectJobApplication error:", error);
      throw error;
    }
    await fetchJobApplications();
  }, [fetchJobApplications]);

  return {
    jobApplications,
    loading,
    fetchJobApplications,
    acceptJobApplication,
    rejectJobApplication,
  };
}
