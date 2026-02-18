import { NavLink } from "react-router-dom";
import {
  GraduationCap,
  LayoutDashboard,
  CalendarDays,
  Users,
  Building2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/schedules", icon: CalendarDays, label: "Schedules" },
  { to: "/instructors", icon: Users, label: "Instructors" },
  { to: "/rooms", icon: Building2, label: "Rooms" },
];

export default function Sidebar() {
  return (
    <aside className="w-60 bg-gray-900 flex flex-col flex-shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-gray-800">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
          <GraduationCap className="h-4.5 w-4.5 text-white" />
        </div>
        <span className="text-white font-semibold text-base tracking-tight">
          ClassSync
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-gray-400 hover:text-white hover:bg-gray-800",
              )
            }
          >
            <Icon className="h-4 w-4 flex-shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-gray-800">
        <p className="text-xs text-gray-500">Class Scheduling System</p>
        <p className="text-xs text-gray-600 mt-0.5">v1.0.0</p>
      </div>
    </aside>
  );
}
