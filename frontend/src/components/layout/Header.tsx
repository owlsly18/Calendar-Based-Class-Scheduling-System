import { useLocation } from "react-router-dom";
import { Bell, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

const PAGE_META: Record<string, { title: string; subtitle: string }> = {
  "/dashboard": {
    title: "Dashboard",
    subtitle: "Calendar view of all class schedules",
  },
  "/schedules": {
    title: "Class Schedules",
    subtitle: "Manage recurring and one-time classes",
  },
  "/instructors": { title: "Instructors", subtitle: "Manage teaching staff" },
  "/rooms": { title: "Rooms", subtitle: "Manage classrooms and venues" },
};

export default function Header() {
  const { pathname } = useLocation();
  const meta = PAGE_META[pathname] ?? { title: "ClassSync", subtitle: "" };

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-3.5 flex items-center justify-between gap-4 flex-shrink-0">
      <div>
        <h1 className="text-base font-semibold text-gray-900 leading-tight">
          {meta.title}
        </h1>
        {meta.subtitle && (
          <p className="text-xs text-muted-foreground mt-0.5">
            {meta.subtitle}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3">
        <div className="relative hidden sm:block">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
          <Input placeholder="Search..." className="pl-8 h-8 w-48 text-xs" />
        </div>

        <button className="relative p-1.5 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors">
          <Bell className="h-4.5 w-4.5" />
          <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-blue-600 rounded-full" />
        </button>

        <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-semibold flex-shrink-0 cursor-pointer">
          A
        </div>
      </div>
    </header>
  );
}
