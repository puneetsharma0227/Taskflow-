import { createContext, useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { api } from "../api/http.js";

const AuthContext = createContext(null);
const LOCAL_USERS_KEY = "taskflow-local-users";
const LOCAL_SESSION_KEY = "taskflow-local-session";

function getLocalUsers() {
  return JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || "[]");
}

function saveLocalUsers(users) {
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
}

function publicLocalUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    verified: true,
    localOnly: true,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadSession() {
      try {
        const { data } = await api.get("/auth/session");
        if (mounted) setUser(data.user);
      } catch {
        const localSession = localStorage.getItem(LOCAL_SESSION_KEY);
        const localUser = getLocalUsers().find((item) => item.id === localSession);
        if (mounted) setUser(localUser ? publicLocalUser(localUser) : null);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadSession();
    return () => {
      mounted = false;
    };
  }, []);

  async function login(values) {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", values);
      setUser(data.user);
      toast.success("Welcome back to TaskFlow AI");
    } catch (error) {
      const localUser = getLocalUsers().find((item) => item.email === values.email && item.password === values.password);
      if (!localUser) {
        setUser(null);
        toast.error(error.response?.data?.error || "Login failed. Create an account first or start the backend.");
        return;
      }

      localStorage.setItem(LOCAL_SESSION_KEY, localUser.id);
      setUser(publicLocalUser(localUser));
      toast.success(`Welcome back, ${localUser.name}`);
    } finally {
      setLoading(false);
    }
  }

  async function register(values) {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", values);
      setUser(data.user);
      toast.success(`Account created for ${data.user.name}`);
    } catch (error) {
      const users = getLocalUsers();
      const emailExists = users.some((item) => item.email === values.email);

      if (emailExists) {
        setUser(null);
        toast.error("This email is already registered locally. Try logging in.");
        return;
      }

      const localUser = {
        id: crypto.randomUUID(),
        name: values.name,
        email: values.email,
        password: values.password,
        role: values.role || "member",
      };
      saveLocalUsers([localUser, ...users]);
      localStorage.setItem(LOCAL_SESSION_KEY, localUser.id);
      setUser(publicLocalUser(localUser));
      toast.success(`Local account created for ${localUser.name}`);
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    try {
      await api.post("/auth/logout");
    } catch {
      // Demo mode still clears local session state.
    }
    localStorage.removeItem(LOCAL_SESSION_KEY);
    setUser(null);
  }

  const value = useMemo(() => ({ user, loading, login, register, logout, setUser }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
