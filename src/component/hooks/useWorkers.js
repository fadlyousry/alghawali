import { useState, useCallback } from "react";
import { supabase } from "../../supabaseClient";

export function useWorkers() {
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchWorkers = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("workers")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      console.error("fetchWorkers error:", error);
    } else {
      console.log("fetchWorkers success, data:", data);
      setWorkers(data || []);
    }
    setLoading(false);
  }, []);

  const addWorker = useCallback(async (workerForm) => {
    const payload = {
      name: workerForm.name,
      nationality: workerForm.nationality || "غير محددة",
      age: workerForm.age ? parseInt(workerForm.age, 10) : null,
      specialty: workerForm.specialty || null,
      experience: workerForm.experience ? parseInt(workerForm.experience, 10) : null,
      salary: workerForm.salary ? parseFloat(workerForm.salary) : null,
      status: "متاحة",
      rating: workerForm.rating ? parseFloat(workerForm.rating) : null,
      phone: workerForm.phone || null,
      email: workerForm.email || null,
    };

    const { error } = await supabase.from("workers").insert([payload]);
    if (error) {
      console.error("addWorker error:", error);
      throw error;
    }
    await fetchWorkers();
  }, [fetchWorkers]);

  const updateWorker = useCallback(async (id, workerForm) => {
    const payload = {
      name: workerForm.name,
      nationality: workerForm.nationality,
      age: workerForm.age ? parseInt(workerForm.age, 10) : null,
      specialty: workerForm.specialty || null,
      experience: workerForm.experience ? parseInt(workerForm.experience, 10) : null,
      salary: workerForm.salary ? parseFloat(workerForm.salary) : null,
      phone: workerForm.phone || null,
      email: workerForm.email || null,
      rating: workerForm.rating ? parseFloat(workerForm.rating) : null,
      status: workerForm.status || "متاحة",
    };

    const { error } = await supabase.from("workers").update(payload).eq("id", id);
    if (error) {
      console.error("updateWorker error:", error);
      throw error;
    }
    await fetchWorkers();
  }, [fetchWorkers]);

  const deleteWorker = useCallback(async (id) => {
    const { error } = await supabase.from("workers").delete().eq("id", id);
    if (error) {
      console.error("deleteWorker error:", error);
      throw error;
    }
    await fetchWorkers();
  }, [fetchWorkers]);

  return {
    workers,
    loading,
    fetchWorkers,
    addWorker,
    updateWorker,
    deleteWorker,
  };
}
