import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { createClient } from "@metagptx/web-sdk";

const client = createClient();

export default function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    handleCallback();
  }, []);

  const handleCallback = async () => {
    try {
      await client.auth.login();
      // Redirect to dashboard after successful login
      navigate("/agent-dashboard");
    } catch (error) {
      console.error("Auth callback error:", error);
      navigate("/login");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="h-12 w-12 text-orange-400 animate-spin mx-auto mb-4" />
        <p className="text-slate-300">Completing authentication...</p>
      </div>
    </div>
  );
}