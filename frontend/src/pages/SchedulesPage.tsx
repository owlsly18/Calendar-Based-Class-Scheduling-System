import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  CalendarDays,
  Clock,
  User,
  Building2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { schedulesApi } from "@/api/schedules";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ScheduleFormModal from "@/components/modals/ScheduleFormModal";
import DeleteConfirmModal from "@/components/modals/DeleteConfirmModal";
import { ClassSchedule } from "@/types";
import { toast } from "@/components/ui/toaster";
import { extractErrorMessage } from "@/api/client";
import { formatDate, formatTime, getRecurrenceLabel } from "@/lib/utils";

const RECURRENCE_VARIANT: Record<
  string,
  "default" | "success" | "warning" | "secondary"
> = {
  none: "secondary",
  daily: "default",
  weekly: "success",
  monthly: "warning",
  custom: "default",
};

function TimeSlotChips({
  slots,
}: {
  slots: { startTime: string; endTime: string }[];
}) {
  return (
    <div className="flex flex-wrap gap-1">
      {slots.map((s, i) => (
        <span
          key={i}
          className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded-full font-medium"
        >
          <Clock className="h-3 w-3" />
          {formatTime(s.startTime)} – {formatTime(s.endTime)}
        </span>
      ))}
    </div>
  );
}

function ScheduleCard({
  schedule,
  onEdit,
  onDelete,
}: {
  schedule: ClassSchedule;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const rule = schedule.recurrenceRule;

  return (
    <Card className="hover:shadow-md transition-shadow bg-white">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: `${schedule.color}22` }}
            >
              <CalendarDays
                className="h-5 w-5"
                style={{ color: schedule.color }}
              />
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-sm text-gray-900 leading-tight truncate">
                {schedule.title}
              </h3>
              <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                <Badge
                  variant={RECURRENCE_VARIANT[rule.type] ?? "default"}
                  className="text-xs"
                >
                  {getRecurrenceLabel(rule.type)}
                </Badge>
                <Badge
                  variant={schedule.isActive ? "success" : "secondary"}
                  className="text-xs"
                >
                  {schedule.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
            </div>
          </div>
          <div className="flex gap-0.5 flex-shrink-0">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-gray-400 hover:text-blue-600"
              onClick={onEdit}
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-gray-400 hover:text-red-600 hover:bg-red-50"
              onClick={onDelete}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          {schedule.instructor && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <User className="h-3.5 w-3.5 flex-shrink-0 text-gray-400" />
              <span className="truncate">
                {typeof schedule.instructor === "object"
                  ? schedule.instructor.name
                  : schedule.instructor}
              </span>
            </div>
          )}
          {schedule.room && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Building2 className="h-3.5 w-3.5 flex-shrink-0 text-gray-400" />
              <span className="truncate">
                {typeof schedule.room === "object"
                  ? schedule.room.name
                  : schedule.room}
              </span>
            </div>
          )}
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <CalendarDays className="h-3.5 w-3.5 flex-shrink-0 text-gray-400" />
            <span>
              {formatDate(rule.startDate)}
              {rule.endDate && ` → ${formatDate(rule.endDate)}`}
            </span>
          </div>
          <TimeSlotChips slots={rule.timeSlots} />
          {rule.type === "weekly" &&
            rule.weekDays &&
            rule.weekDays.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {rule.weekDays.map((d) => (
                  <span
                    key={d}
                    className="bg-gray-100 text-gray-600 text-xs px-1.5 py-0.5 rounded capitalize"
                  >
                    {d.slice(0, 3)}
                  </span>
                ))}
              </div>
            )}
          {schedule.description && (
            <div>
              <button
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-gray-700 transition-colors"
                onClick={() => setExpanded((v) => !v)}
              >
                {expanded ? (
                  <ChevronUp className="h-3 w-3" />
                ) : (
                  <ChevronDown className="h-3 w-3" />
                )}
                {expanded ? "Hide" : "Show"} description
              </button>
              {expanded && (
                <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
                  {schedule.description}
                </p>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function SchedulesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editSchedule, setEditSchedule] = useState<ClassSchedule | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ClassSchedule | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["schedules", page, search],
    queryFn: () =>
      schedulesApi.getAll({ page, limit: 12, search: search || undefined }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => schedulesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schedules"] });
      queryClient.invalidateQueries({ queryKey: ["occurrences"] });
      toast({
        title: "Schedule Deleted",
        description: "Class schedule removed successfully",
        variant: "success",
      });
      setDeleteTarget(null);
    },
    onError: (err) => {
      toast({
        title: "Delete Failed",
        description: extractErrorMessage(err),
        variant: "destructive",
      });
    },
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">
            Class Schedules
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {data?.pagination?.total ?? 0} total schedules
          </p>
        </div>
        <Button
          onClick={() => {
            setEditSchedule(null);
            setShowForm(true);
          }}
          className="gap-1.5"
        >
          <Plus className="h-4 w-4" />
          Add Schedule
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Search schedules..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="pl-9"
        />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-48">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      ) : (
        <>
          {!data?.data.length ? (
            <div className="text-center py-16 text-muted-foreground bg-white rounded-lg border border-dashed border-gray-200">
              <CalendarDays className="h-12 w-12 mx-auto mb-3 opacity-20" />
              <p className="text-base font-medium">No schedules found</p>
              <p className="text-sm mt-1">
                Create your first class schedule to get started
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.data.map((schedule) => (
                <ScheduleCard
                  key={schedule._id}
                  schedule={schedule}
                  onEdit={() => {
                    setEditSchedule(schedule);
                    setShowForm(true);
                  }}
                  onDelete={() => setDeleteTarget(schedule)}
                />
              ))}
            </div>
          )}
          {data && data.pagination.totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-4">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <span className="text-sm text-muted-foreground px-2">
                Page {page} of {data.pagination.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page === data.pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}

      <ScheduleFormModal
        open={showForm}
        onClose={() => {
          setShowForm(false);
          setEditSchedule(null);
        }}
        schedule={editSchedule}
      />

      <DeleteConfirmModal
        open={!!deleteTarget}
        title="Delete Schedule"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        isLoading={deleteMutation.isPending}
        onConfirm={() =>
          deleteTarget && deleteMutation.mutate(deleteTarget._id)
        }
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
