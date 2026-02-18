import { useState, useCallback } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin, { DateSelectArg } from "@fullcalendar/interaction";
import listPlugin from "@fullcalendar/list";
import { EventClickArg, DatesSetArg } from "@fullcalendar/core";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, Users, Building2, BookOpen } from "lucide-react";
import { schedulesApi } from "@/api/schedules";
import { instructorsApi } from "@/api/instructors";
import { roomsApi } from "@/api/rooms";
import { Card, CardContent } from "@/components/ui/card";
import OccurrenceDetailModal from "@/components/modals/OccurrenceDetailModal";
import ScheduleFormModal from "@/components/modals/ScheduleFormModal";
import { Occurrence } from "@/types";

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: number | string;
  color: string;
}) {
  return (
    <Card className="bg-white">
      <CardContent className="p-5 flex items-center gap-4">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: `${color}22` }}
        >
          <Icon className="h-5 w-5" style={{ color }} />
        </div>
        <div>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const [dateRange, setDateRange] = useState(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return {
      startDate: start.toISOString().slice(0, 10),
      endDate: end.toISOString().slice(0, 10),
    };
  });
  const [selectedOccurrence, setSelectedOccurrence] =
    useState<Occurrence | null>(null);
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [defaultDate, setDefaultDate] = useState<string | undefined>();

  const { data: occurrencesData } = useQuery({
    queryKey: ["occurrences", dateRange.startDate, dateRange.endDate],
    queryFn: () => schedulesApi.getOccurrences(dateRange),
  });

  const { data: schedulesData } = useQuery({
    queryKey: ["schedules", 1, ""],
    queryFn: () => schedulesApi.getAll({ limit: 1 }),
  });

  const { data: instructorsData } = useQuery({
    queryKey: ["instructors", 1, ""],
    queryFn: () => instructorsApi.getAll({ limit: 1 }),
  });

  const { data: roomsData } = useQuery({
    queryKey: ["rooms", 1, ""],
    queryFn: () => roomsApi.getAll({ limit: 1 }),
  });

  const calendarEvents = (occurrencesData?.data ?? []).map((occ) => ({
    id: `${occ.scheduleId}-${occ.date}-${occ.startTime}`,
    title: occ.title,
    start: `${occ.date}T${occ.startTime}`,
    end: `${occ.date}T${occ.endTime}`,
    backgroundColor: occ.color ?? "#6366f1",
    borderColor: occ.color ?? "#6366f1",
    textColor: "#fff",
    extendedProps: { occurrence: occ },
  }));

  const handleDatesSet = useCallback((arg: DatesSetArg) => {
    setDateRange({
      startDate: arg.start.toISOString().slice(0, 10),
      endDate: arg.end.toISOString().slice(0, 10),
    });
  }, []);

  const handleEventClick = useCallback((arg: EventClickArg) => {
    const occ = arg.event.extendedProps.occurrence as Occurrence;
    setSelectedOccurrence(occ);
  }, []);

  const handleDateSelect = useCallback((arg: DateSelectArg) => {
    setDefaultDate(arg.startStr.slice(0, 10));
    setShowScheduleForm(true);
  }, []);

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={BookOpen}
          label="Total Schedules"
          value={schedulesData?.pagination.total ?? "—"}
          color="#6366f1"
        />
        <StatCard
          icon={CalendarDays}
          label="This Period"
          value={occurrencesData?.data.length ?? "—"}
          color="#3b82f6"
        />
        <StatCard
          icon={Users}
          label="Active Instructors"
          value={instructorsData?.pagination.total ?? "—"}
          color="#10b981"
        />
        <StatCard
          icon={Building2}
          label="Rooms"
          value={roomsData?.pagination.total ?? "—"}
          color="#f59e0b"
        />
      </div>

      {/* Calendar */}
      <Card className="bg-white">
        <CardContent className="p-4">
          <FullCalendar
            plugins={[
              dayGridPlugin,
              timeGridPlugin,
              interactionPlugin,
              listPlugin,
            ]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: "prev,next today",
              center: "title",
              right: "dayGridMonth,timeGridWeek,timeGridDay,listWeek",
            }}
            events={calendarEvents}
            datesSet={handleDatesSet}
            eventClick={handleEventClick}
            selectable={true}
            select={handleDateSelect}
            height="auto"
            eventTimeFormat={{
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            }}
          />
        </CardContent>
      </Card>

      <OccurrenceDetailModal
        open={!!selectedOccurrence}
        occurrence={selectedOccurrence}
        onClose={() => setSelectedOccurrence(null)}
      />

      <ScheduleFormModal
        open={showScheduleForm}
        onClose={() => {
          setShowScheduleForm(false);
          setDefaultDate(undefined);
        }}
        defaultDate={defaultDate}
      />
    </div>
  );
}
