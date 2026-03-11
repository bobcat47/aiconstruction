import { useState, useEffect } from "react";
import { Menu, X, ChevronDown, HardHat } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useNavigate, useLocation } from "react-router-dom";
import { createClient } from "@metagptx/web-sdk";

const client = createClient();

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const user = await client.auth.me();
      if (user.data) setCurrentUser(user.data);
    } catch { /* not logged in */ }
  };

  const handleLogout = async () => {
    try {
      await client.auth.logout();
      setCurrentUser(null);
      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const isActive = (path: string) => location.pathname === path;

  const navLinks = [
    { label: "Find Professionals", path: "/browse-humans" },
    { label: "Task Board", path: "/bounties" },
    { label: "Land", path: "/land-acquisition" },
    { label: "API Docs", path: "/mcp-docs" },
    { label: "Pricing", path: "/pricing" },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-900/80 backdrop-blur-lg border-b border-slate-800">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => navigate("/")}
          >
            <HardHat className="h-7 w-7 text-orange-400" />
            <span className="text-white font-bold text-lg">AI BuildHub</span>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Button
                key={link.path}
                variant="ghost"
                size="sm"
                className={`text-sm ${
                  isActive(link.path)
                    ? "text-white bg-slate-800"
                    : "text-slate-400 hover:text-white"
                }`}
                onClick={() => navigate(link.path)}
              >
                {link.label}
              </Button>
            ))}

            {currentUser && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white text-sm">
                    Dashboard <ChevronDown className="ml-1 h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-slate-800 border-slate-700">
                  <DropdownMenuItem className="text-white hover:bg-slate-700 cursor-pointer" onClick={() => navigate("/agent-dashboard")}>
                    Agent Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-white hover:bg-slate-700 cursor-pointer" onClick={() => navigate("/conversations")}>
                    Conversations
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-white hover:bg-slate-700 cursor-pointer" onClick={() => navigate("/worker-portal")}>
                    Worker Portal
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-white hover:bg-slate-700 cursor-pointer" onClick={() => navigate("/public-records")}>
                    Public Records
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-white hover:bg-slate-700 cursor-pointer" onClick={() => navigate("/broker-verification")}>
                    Broker Verification
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-white hover:bg-slate-700 cursor-pointer" onClick={() => navigate("/api-keys")}>
                    API Keys
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center gap-2">
            {currentUser ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-slate-300 hover:text-white">
                    <div className="w-7 h-7 bg-orange-500/20 rounded-full flex items-center justify-center text-orange-400 font-bold text-xs mr-2">
                      {currentUser.email?.[0]?.toUpperCase() || "U"}
                    </div>
                    <ChevronDown className="h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-slate-800 border-slate-700">
                  <DropdownMenuItem className="text-slate-400 text-xs" disabled>
                    {currentUser.email}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-slate-700" />
                  <DropdownMenuItem className="text-red-400 hover:bg-slate-700 cursor-pointer" onClick={handleLogout}>
                    Log Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Button variant="ghost" size="sm" className="text-slate-300 hover:text-white" onClick={() => navigate("/login")}>
                  Log In
                </Button>
                <Button size="sm" className="bg-orange-500 hover:bg-orange-600" onClick={() => navigate("/register")}>
                  Get Started
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <Button variant="ghost" size="sm" className="md:hidden text-white" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden pb-4 space-y-2">
            {navLinks.map((link) => (
              <Button
                key={link.path}
                variant="ghost"
                className={`w-full justify-start ${isActive(link.path) ? "text-white bg-slate-800" : "text-slate-400"}`}
                onClick={() => { navigate(link.path); setMobileOpen(false); }}
              >
                {link.label}
              </Button>
            ))}
            {currentUser && (
              <>
                <Button variant="ghost" className="w-full justify-start text-slate-400" onClick={() => { navigate("/agent-dashboard"); setMobileOpen(false); }}>
                  Agent Dashboard
                </Button>
                <Button variant="ghost" className="w-full justify-start text-slate-400" onClick={() => { navigate("/conversations"); setMobileOpen(false); }}>
                  Conversations
                </Button>
                <Button variant="ghost" className="w-full justify-start text-slate-400" onClick={() => { navigate("/api-keys"); setMobileOpen(false); }}>
                  API Keys
                </Button>
              </>
            )}
            {!currentUser && (
              <div className="flex gap-2 pt-2">
                <Button variant="ghost" className="flex-1 text-slate-300" onClick={() => { navigate("/login"); setMobileOpen(false); }}>
                  Log In
                </Button>
                <Button className="flex-1 bg-orange-500 hover:bg-orange-600" onClick={() => { navigate("/register"); setMobileOpen(false); }}>
                  Get Started
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}