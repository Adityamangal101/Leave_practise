import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

// 🔹 Base API URL
const BASE_URL = "http://localhost:8000/api";

// 🔹 Helper to get auth headers
function getAuthHeaders() {
  const token = localStorage.getItem("token");

  return {
    "Content-Type": "application/json",
    Authorization: token ? `Bearer ${token}` : "",
  };
}

// ======================================================
// 🔹 GET MY LEAVES
// ======================================================
export function useMyLeaves() {
  return useQuery({
    queryKey: ["myLeaves"],
    queryFn: async () => {
      const res = await fetch(`${BASE_URL}/leaves/my-leaves`, {
        headers: getAuthHeaders(),
      });

      if (!res.ok) {
        throw new Error("Failed to fetch leaves");
      }

      return res.json();
    },
  });
}

// ======================================================
// 🔹 GET CALENDAR LEAVES
// ======================================================
export function useCalendarLeaves() {
  return useQuery({
    queryKey: ["calendarLeaves"],
    queryFn: async () => {
      const res = await fetch(`${BASE_URL}/leaves/calendar`, {
        headers: getAuthHeaders(),
      });

      if (!res.ok) {
        throw new Error("Failed to fetch calendar");
      }

      return res.json();
    },
  });
}

// ======================================================
// 🔹 APPLY FOR LEAVE
// ======================================================
export function useApplyLeave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      startDate: string;
      endDate: string;
      leaveType: string;
    }) => {
      const res = await fetch(`${BASE_URL}/leaves/apply`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        throw new Error("Failed to apply for leave");
      }

      return res.json();
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myLeaves"] });
      queryClient.invalidateQueries({ queryKey: ["calendarLeaves"] });
    },
  });
}

// ======================================================
// 🔹 CANCEL LEAVE
// ======================================================
export function useCancelLeave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`${BASE_URL}/leaves/cancel/${id}`, {
        method: "PUT",
        headers: getAuthHeaders(),
      });

      if (!res.ok) {
        throw new Error("Failed to cancel leave");
      }

      return res.json();
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myLeaves"] });
      queryClient.invalidateQueries({ queryKey: ["calendarLeaves"] });
    },
  });
}