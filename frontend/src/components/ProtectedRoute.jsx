import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return null; // still checking the stored token — avoid a flash redirect
  if (!user) return <Navigate to="/" replace />;

  return children;
}