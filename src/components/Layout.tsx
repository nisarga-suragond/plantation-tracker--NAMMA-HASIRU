import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, PlusCircle, MapPin, BarChart2, User, LogOut, Sprout } from "lucide-react";
import { auth } from "../lib/firebase";
import { signOut } from "firebase/auth";
import { useAuth } from "../App";
import { cn } from "./ui";

export default function Layout() {
  const { profile } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  const navItems = [
    { to: "/", icon: LayoutDashboard, label: "Dashboard" },
    { to: "/add", icon: PlusCircle, label: "Add Plant" },
    { to: "/map", icon: MapPin, label: "Map" },
    { to: "/analytics", icon: BarChart2, label: "Analytics" },
    { to: "/profile", icon: User, label: "Profile" },
  ];

  return (
    <div className="min-h-screen bg-bento-bg flex flex-col md:flex-row">
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-bento-border">
        <div className="flex items-center gap-2">
          <Sprout className="text-bento-forest-800 w-6 h-6" />
          <span className="font-extrabold text-bento-forest-900 tracking-tight">NAMMA HASIRU</span>
        </div>
        <img 
          src={profile?.photoURL || "https://api.dicebear.com/7.x/avataaars/svg?seed=leaf"} 
          className="w-8 h-8 rounded-full border border-bento-border" 
          alt="Avatar"
        />
      </header>

      {/* Sidebar (Desktop) */}
      <aside className="fixed bottom-0 left-0 right-0 z-50 md:sticky md:top-0 md:h-screen md:w-[240px] bg-bento-forest-900 text-bento-forest-200 p-4 md:p-6 flex flex-row md:flex-col justify-around md:justify-start gap-1 md:gap-2">
        <div className="hidden md:flex items-center gap-2 mb-12 px-2">
          <div className="w-10 h-10 bg-bento-forest-800 rounded-xl flex items-center justify-center text-xl shadow-lg shadow-black/20">🌿</div>
          <h1 className="text-xl font-extrabold text-white tracking-tighter">Namma Hasiru</h1>
        </div>

        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => 
              cn(
                "flex flex-col md:flex-row items-center gap-1 md:gap-3 px-3 md:px-4 py-3 rounded-xl transition-all duration-200 font-medium",
                isActive 
                  ? "bg-bento-forest-800 text-white shadow-lg shadow-black/10" 
                  : "text-bento-forest-300 hover:text-white hover:bg-white/5"
              )
            }
          >
            <item.icon className="w-5 h-5" />
            <span className="text-[10px] md:text-[14px]">{item.label}</span>
          </NavLink>
        ))}

        <div className="hidden md:flex flex-col mt-auto gap-6 pt-8 border-t border-white/5">
          <div className="flex items-center gap-3 px-2">
             <img 
              src={profile?.photoURL || "https://api.dicebear.com/7.x/avataaars/svg?seed=leaf"} 
              className="w-10 h-10 rounded-xl border border-white/10" 
              alt="Avatar"
            />
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-bold text-white truncate">{profile?.displayName || "Volunteer"}</span>
              <span className="text-[10px] text-bento-forest-300 uppercase tracking-widest font-semibold">{profile?.village || "Regional"}</span>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2 text-red-300 hover:text-red-100 hover:bg-red-500/10 rounded-lg transition-colors group"
          >
            <LogOut className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <span className="text-sm font-semibold">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 pb-24 md:p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
