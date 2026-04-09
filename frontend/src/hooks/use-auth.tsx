import { createContext, useContext, ReactNode } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

const BASE_URL = "http://localhost:8000";

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
  leaveBalance: number;
  createdAt: string;
};

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (credentials: { email: string; password: string }) => void;
  register: (data: {
    name: string;
    email: string;
    password: string;
    role?: string;
  }) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // ----------------------------
  // GET CURRENT USER
  // ----------------------------
  const { data: user, isLoading } = useQuery<User | null>({
    queryKey: ["current-user"],
    queryFn: async () => {
      const token = localStorage.getItem("token");
      if (!token) return null;

      const res = await fetch(`${BASE_URL}/api/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        localStorage.removeItem("token");
        return null;
      }

      if (!res.ok) throw new Error("Failed to fetch user");

      return await res.json();
    },
    retry: false,
  });

  // ----------------------------
  // LOGIN
  // ----------------------------
  const loginMutation = useMutation({
    mutationFn: async (credentials: { email: string; password: string }) => {
      const res = await fetch(`${BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.detail || "Login failed");
      }

      return await res.json();
    },
    onSuccess: (data) => {
      localStorage.setItem("token", data.token);

      const userData: User = {
        id: data.id,
        name: data.name,
        email: data.email,
        role: data.role,
        leaveBalance: data.leaveBalance,
        createdAt: data.createdAt,
      };

      queryClient.setQueryData(["current-user"], userData);

      toast({
        title: "Welcome back!",
        description: `Logged in as ${data.name}`,
      });

      setLocation("/");
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: error.message,
      });
    },
  });

  // ----------------------------
  // REGISTER
  // ----------------------------
  const registerMutation = useMutation({
    mutationFn: async (data: {
      name: string;
      email: string;
      password: string;
      role?: string;
    }) => {
      const res = await fetch(`${BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.detail || "Registration failed");
      }

      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Account created!",
        description: "You can now login.",
      });

      setLocation("/login");
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: error.message,
      });
    },
  });

  // ----------------------------
  // LOGOUT
  // ----------------------------
  const logoutMutation = useMutation({
    mutationFn: async () => {
      localStorage.removeItem("token");
    },
    onSuccess: () => {
      queryClient.setQueryData(["current-user"], null);
      queryClient.clear();
      setLocation("/login");
    },
  });

  return (
    <AuthContext.Provider
      value={{
        user: user || null,
        isLoading,
        login: loginMutation.mutate,
        register: registerMutation.mutate,
        logout: logoutMutation.mutate,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}