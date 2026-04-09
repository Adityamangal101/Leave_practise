import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

// 🔹 Base URL
const BASE_URL = "http://localhost:8000/api";

// 🔹 Auth headers
function getAuthHeaders() {
  const token = localStorage.getItem("token");

  return {
    "Content-Type": "application/json",
    Authorization: token ? `Bearer ${token}` : "",
  };
}

// ======================================================
// 🔹 GET PENDING REQUESTS
// ======================================================
export function usePendingRequests() {
  return useQuery({
    queryKey: ["pendingRequests"],
    queryFn: async () => {
      const res = await fetch(`${BASE_URL}/manager/pending`, {
        headers: getAuthHeaders(),
      });

      if (!res.ok) {
        throw new Error("Failed to fetch pending requests");
      }

      return res.json();
    },
  });
}

// ======================================================
// 🔹 APPROVE LEAVE
// ======================================================
export function useApproveLeave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      managerComment,
    }: {
      id: number;
      managerComment?: string;
    }) => {
      const res = await fetch(
        `${BASE_URL}/manager/approve/${id}`,
        {
          method: "PUT",
          headers: getAuthHeaders(),
          body: JSON.stringify({ managerComment }),
        }
      );

      if (!res.ok) {
        throw new Error("Failed to approve leave");
      }

      return res.json();
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pendingRequests"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardAnalytics"] });
    },
  });
}

// ======================================================
// 🔹 REJECT LEAVE
// ======================================================
export function useRejectLeave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      managerComment,
    }: {
      id: number;
      managerComment: string;
    }) => {
      const res = await fetch(
        `${BASE_URL}/manager/reject/${id}`,
        {
          method: "PUT",
          headers: getAuthHeaders(),
          body: JSON.stringify({ managerComment }),
        }
      );

      if (!res.ok) {
        throw new Error("Failed to reject leave");
      }

      return res.json();
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pendingRequests"] });
      queryClient.invalidateQueries({ queryKey: ["dashboardAnalytics"] });
    },
  });
}