import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { roleHome } from "../auth/roleHome";
import "./LoginPage.css";

function getErrorText(err) {
    const data = err.response?.data;
    if (data?.fieldErrors && Object.keys(data.fieldErrors).length > 0) {
        return Object.values(data.fieldErrors).join(". ");
    }
    if (data?.message) {
        return data.message;
    }
    if (!err.response) {
        return "Cannot reach the server. Is the backend running?";
    }
    return "Login failed. Please try again.";
}

export default function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            const profile = await login(email.trim(), password);
            navigate(roleHome(profile.role), { replace: true });
        } catch (err) {
            setError(getErrorText(err));
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="login-wrap">
            <form className="login-card" onSubmit={handleSubmit}>
                <h1>MessWala</h1>
                <p className="login-sub">Login to your account</p>

                {error && <div className="login-error">{error}</div>}

                <label htmlFor="email">Email</label>
                <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                />

                <label htmlFor="password">Password</label>
                <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Your password"
                    required
                />

                <button type="submit" disabled={loading} className="login-btn">
                    {loading ? "Logging in..." : "Login"}
                </button>
            </form>
        </div>
    );
}