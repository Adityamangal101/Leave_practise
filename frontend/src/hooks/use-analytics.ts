import { useQuery } from "@tanstack/react-query";

// 🔹 Base URL
const BASE_URL = "http://localhost:8000/api";

// 🔹 Auth headers
function getAuthHeaders() {
  const token = localStorage.getItem("token");

  return {
    Authorization: token ? `Bearer ${token}` : "",
  };
}

// ======================================================
// 🔹 DASHBOARD ANALYTICS
// ======================================================
export function useDashboardAnalytics() {
  return useQuery({
    queryKey: ["dashboardAnalytics"],
    queryFn: async () => {
      const res = await fetch(`${BASE_URL}/analytics/dashboard`, {
        headers: getAuthHeaders(),
      });

      if (!res.ok) {
        throw new Error("Failed to fetch analytics");
      }

      return res.json();
    },
  });
}