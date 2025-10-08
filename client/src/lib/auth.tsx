import { createContext, useContext, useState, useEffect } from "react";
import type { User, Driver } from "@shared/schema";

interface AuthContextType {
  user: User | null;
  driver: Driver | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<User>;
  logout: () => void;
  isAuthenticated: boolean;
  setDriverProfile: (driver: Driver) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [driver, setDriver] = useState<Driver | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedDriver = localStorage.getItem("driver");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    if (storedDriver) {
      setDriver(JSON.parse(storedDriver));
    }
  }, []);

  const login = async (email: string, password: string) => {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      throw new Error("Login failed");
    }

    const data = await response.json();
    setUser(data.user);
    setDriver(data.driver);
    localStorage.setItem("user", JSON.stringify(data.user));
    if (data.driver) {
      localStorage.setItem("driver", JSON.stringify(data.driver));
    }
  };

  const register = async (data: any) => {
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error("Registration failed");
    }

    const userData = await response.json();
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
    return userData;
  };

  const logout = () => {
    setUser(null);
    setDriver(null);
    localStorage.removeItem("user");
    localStorage.removeItem("driver");
  };

  const setDriverProfile = (driverProfile: Driver) => {
    setDriver(driverProfile);
    localStorage.setItem("driver", JSON.stringify(driverProfile));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        driver,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        setDriverProfile,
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
