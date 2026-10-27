import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { BiLogOut } from "react-icons/bi";
import { 
  FileCode2, 
  Users, 
  Layers, 
  Trophy, 
  Menu, 
  X, 
  ShieldCheck, 
  Code 
} from "lucide-react";
import ThemeToggle from "./common/ThemeToggle";
import { logoutUser } from "../shared/networking/api/userApi/logoutUser";

const navLinks = [
  { to: "", label: "Question Bank", icon: FileCode2, end: true },
  { to: "users", label: "User Management", icon: Users },
  { to: "batches", label: "Batches", icon: Layers },
  { to: "contests", label: "Contests", icon: Trophy },
];

const AdminNavbar = () => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logoutUser();
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  };

  return (
    <nav className="sticky top-0 z-40 bg-bg-secondary/85 backdrop-blur-md border-b border-border-primary transition-colors duration-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left: Brand / Logo */}
          <div 
            onClick={() => navigate("/admin")}
            className="flex items-center gap-3 cursor-pointer select-none group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-primary to-indigo-400 flex items-center justify-center text-white shadow-md shadow-brand-primary/20 group-hover:scale-105 transition-transform duration-200">
              <Code size={22} className="stroke-[2.5]" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold tracking-tight text-text-primary">
                  CodeFusion
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold tracking-wide uppercase px-2 py-0.5 rounded-full bg-brand-light text-brand-primary border border-brand-border/50">
                  <ShieldCheck size={11} /> Admin
                </span>
              </div>
              <span className="text-[11px] text-text-muted hidden sm:inline -mt-0.5">
                Instructor & Contest Management
              </span>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-1.5 bg-bg-tertiary/60 p-1.5 rounded-xl border border-border-primary/80">
            {navLinks.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer
                  ${
                    isActive
                      ? "bg-bg-secondary text-brand-primary shadow-xs font-semibold ring-1 ring-border-primary"
                      : "text-text-secondary hover:text-text-primary hover:bg-bg-hover/80"
                  }`
                }
              >
                <Icon size={16} />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>

          {/* Right Action Cluster */}
          <div className="hidden md:flex items-center gap-3">
            <ThemeToggle size="md" />

            <div className="h-6 w-px bg-border-primary" />

            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-text-secondary hover:text-status-danger hover:bg-status-danger-bg rounded-lg border border-transparent hover:border-status-danger/30 transition-all duration-200 cursor-pointer"
              title="Sign out of Admin Panel"
            >
              <BiLogOut size={18} />
              <span>Logout</span>
            </button>
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle size="sm" />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-bg-hover border border-border-primary transition-colors cursor-pointer"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-3 border-t border-border-primary space-y-1 animate-fadeIn">
            {navLinks.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors
                  ${
                    isActive
                      ? "bg-brand-light text-brand-primary font-semibold"
                      : "text-text-secondary hover:text-text-primary hover:bg-bg-hover"
                  }`
                }
              >
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            ))}

            <div className="pt-2 border-t border-border-primary/60">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-status-danger hover:bg-status-danger-bg rounded-lg transition-colors cursor-pointer"
              >
                <BiLogOut size={18} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default AdminNavbar;
