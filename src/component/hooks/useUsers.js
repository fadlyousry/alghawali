import { useState, useCallback } from "react";
import { supabase } from "../../supabaseClient";

export function useUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("users")
      .select("id, email, is_admin, created_at")
      .order("created_at", { ascending: false });
    if (error) {
      console.error("fetchUsers error:", error);
    } else {
      setUsers(data || []);
    }
    setLoading(false);
  }, []);

  const addUser = useCallback(async ({ email, password, is_admin = false }) => {
    // NOTE: password stored as plain text in "users" table per schema provided.
    // In real app you should hash passwords on server-side or use Supabase Auth.
    const payload = { email, password, is_admin };
    const { error } = await supabase.from("users").insert([payload]);
    if (error) {
      console.error("addUser error:", error);
      throw error;
    }
    await fetchUsers();
  }, [fetchUsers]);

  const updateUser = useCallback(async (id, { email, password, is_admin }) => {
    const payload = { email };
    if (typeof is_admin !== "undefined") payload.is_admin = is_admin;
    if (password) payload.password = password; // note: replace password if provided

    const { error } = await supabase.from("users").update(payload).eq("id", id);
    if (error) {
      console.error("updateUser error:", error);
      throw error;
    }
    await fetchUsers();
  }, [fetchUsers]);

  const deleteUser = useCallback(async (id) => {
    const { error } = await supabase.from("users").delete().eq("id", id);
    if (error) {
      console.error("deleteUser error:", error);
      throw error;
    }
    await fetchUsers();
  }, [fetchUsers]);

  return { users, loading, fetchUsers, addUser, updateUser, deleteUser };
}
