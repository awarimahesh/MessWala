import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    if (!user) return null;

    function handleLogout() {
        logout();
        navigate("/login");
    }

    return (
        <nav
            style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "10px 16px",
                background: "#ffffff",
                borderBottom: "1px solid #e3e3e3",
            }}
        >
            <strong>MessWala</strong>
            <span>
        {user.name} ({user.role}){" "}
                <button onClick={handleLogout}>Logout</button>
      </span>
        </nav>
    );
}