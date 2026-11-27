import { createContext, useContext, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

function readStoredUser() {
    try {
        const raw = localStorage.getItem("user");
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export function AuthProvider({ children }) {
    const [user, setUser] = useState(readStoredUser);

    async function login(email, password) {
        const { data } = await api.post("/api/auth/login", { email, password });

        const profile = {
            id: data.id,
            name: data.name,
            email: data.email,
            role: data.role,
        };
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(profile));
        setUser(profile);
        return profile;
    }

    function logout() {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
    }

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}