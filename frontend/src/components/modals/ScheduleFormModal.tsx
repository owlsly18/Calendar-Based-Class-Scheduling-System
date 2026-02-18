import { useEffect } from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { schedulesApi } from "@/api/schedules";
import { instructorsApi } from "@/api/instructors";
import { roomsApi } from "@/api/rooms";
import { ClassSchedule } from "@/types";
import {
  CreateClassScheduleSchema,
  CreateClassScheduleInput,
} from "@/lib/validations";
import { toast } from "@/components/ui/toaster";
import { extractErrorMessage, extractFieldErrors } from "@/api/client";
import { WEEKDAYS, COLOR_OPTIONS, cn } from "@/lib/utils";

interface ScheduleFormModalProps {
  open: boolean;
  onClose: () => void;
  schedule?: ClassSchedule | null;
  defaultDate?: string;
}

const RECURRENCE_OPTIONS = [
  { value: "none", label: "One-time" },
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "custom", label: "Custom (multi-weekday)" },
];

const MONTH_DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

export default function ScheduleFormModal({
  open,
  onClose,
  schedule,
  defaultDate,
}: ScheduleFormModalProps) {
  const queryClient = useQueryClient();
  const isEdit = !!schedule;

  const { data: instructorsData } = useQuery({
    queryKey: ["instructors", "all"],
    queryFn: () => instructorsApi.getAll({ limit: 100 }),
    enabled: open,
  });

  const { data: roomsData } = useQuery({
    queryKey: ["rooms", "all"],
    queryFn: () => roomsApi.getAll({ limit: 100 }),
    enabled: open,
  });

  const instructors = instructorsData?.data ?? [];
  const rooms = roomsData?.data ?? [];

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    control,
    setError,
    formState: { errors },
  } = useForm<CreateClassScheduleInput>({
    resolver: zodResolver(CreateClassScheduleSchema),
    defaultValues: {
      title: "",
      description: "",
      color: "#6366f1",
      isActive: true,
      recurrenceRule: {
        type: "none",
        startDate: defaultDate ?? new Date().toISOString().slice(0, 10),
        timeSlots: [{ startTime: "09:00", endTime: "10:00" }],
        weekDays: [],
        monthDays: [],
        interval: 1,
      },
    },
  });

  const {
    fields: timeSlotFields,
    append: appendSlot,
    remove: removeSlot,
  } = useFieldArray({ control, name: "recurrenceRule.timeSlots" });

  const recurrenceType = watch("recurrenceRule.type");
  const selectedWeekDays = watch("recurrenceRule.weekDays") ?? [];
  const selectedMonthDays = watch("recurrenceRule.monthDays") ?? [];
  const selectedColor = watch("color");
  const isActiveVal = watch("isActive");

  useEffect(() => {
    if (open) {
      if (schedule) {
        const r = schedule.recurrenceRule;
        reset({
          title: schedule.title,
          description: schedule.description ?? "",
          instructor:
            typeof schedule.instructor === "object"
              ? schedule.instructor._id
              : (schedule.instructor ?? undefined),
          room:
            typeof schedule.room === "object"
              ? schedule.room._id
              : (schedule.room ?? undefined),
          color: schedule.color ?? "#6366f1",
          isActive: schedule.isActive,
          recurrenceRule: {
            type: r.type,
            startDate: r.startDate.slice(0, 10),
            endDate: r.endDate ? r.endDate.slice(0, 10) : "",
            interval: r.interval ?? 1,
            weekDays: r.weekDays ?? [],
            monthDays: r.monthDays ?? [],
            occurrenceCount: r.occurrenceCount,
            timeSlots: r.timeSlots,
          },
        });
      } else {
        reset({
          title: "",
          description: "",
          color: "#6366f1",
          isActive: true,
          recurrenceRule: {
            type: "none",
            startDate: defaultDate ?? new Date().toISOString().slice(0, 10),
            timeSlots: [{ startTime: "09:00", endTime: "10:00" }],
            weekDays: [],
            monthDays: [],
            interval: 1,
          },
        });
      }
    }
  }, [open, schedule, defaultDate, reset]);

  const toggleWeekDay = (day: string) => {
    const current = selectedWeekDays ?? [];
    setValue(
      "recurrenceRule.weekDays",
      current.includes(day)
        ? current.filter((d) => d !== day)
        : [...current, day],
    );
  };

  const toggleMonthDay = (day: number) => {
    const current = selectedMonthDays ?? [];
    setValue(
      "recurrenceRule.monthDays",
      current.includes(day)
        ? current.filter((d) => d !== day)
        : [...current, day],
    );
  };

  const mutation = useMutation({
    mutationFn: (data: CreateClassScheduleInput) =>
      isEdit
        ? schedulesApi.update(schedule!._id, data)
        : schedulesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schedules"] });
      queryClient.invalidateQueries({ queryKey: ["occurrences"] });
      toast({
        title: isEdit ? "Schedule Updated" : "Schedule Created",
        description: isEdit ? "Saved successfully" : "Created successfully",
        variant: "success",
      });
      onClose();
    },
    onError: (err) => {
      const fieldErrors = extractFieldErrors(err);
      if (fieldErrors.length > 0) {
        fieldErrors.forEach(({ field, message }) =>
          setError(field as keyof CreateClassScheduleInput, { message }),
        );
        toast({
          title: "Validation Error",
          description: "Please fix the errors below",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Failed",
          description: extractErrorMessage(err),
          variant: "destructive",
        });
      }
    },
  });

  const recurrenceErrors = errors.recurrenceRule as
    | Record<string, { message?: string }>
    | undefined;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Schedule" : "Create Schedule"}
          </DialogTitle>
        </DialogHeader>

        <form
          onSubmit={handleSubmit((d) => mutation.mutate(d))}
          className="space-y-5"
        >
          {/* Basic Info */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                {...register("title")}
                placeholder="Advanced Mathematics"
              />
              {errors.title && (
                <p className="text-xs text-red-500">{errors.title.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                {...register("description")}
                placeholder="Optional description..."
                rows={2}
                className="resize-none"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Instructor</Label>
                <Controller
                  control={control}
                  name="instructor"
                  render={({ field }) => (
                    <Select
                      value={field.value ?? ""}
                      onValueChange={(v) => field.onChange(v || undefined)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select instructor" />
                      </SelectTrigger>
                      <SelectContent>
                        {instructors
                          .filter((i) => i.isActive)
                          .map((i) => (
                            <SelectItem key={i._id} value={i._id}>
                              {i.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Room</Label>
                <Controller
                  control={control}
                  name="room"
                  render={({ field }) => (
                    <Select
                      value={field.value ?? ""}
                      onValueChange={(v) => field.onChange(v || undefined)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select room" />
                      </SelectTrigger>
                      <SelectContent>
                        {rooms
                          .filter((r) => r.isActive)
                          .map((r) => (
                            <SelectItem key={r._id} value={r._id}>
                              {r.name} (cap. {r.capacity})
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Color</Label>
              <div className="flex items-center gap-2 flex-wrap">
                {COLOR_OPTIONS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    title={c.label}
                    className={cn(
                      "w-7 h-7 rounded-full border-2 transition-transform hover:scale-110",
                      selectedColor === c.value
                        ? "border-gray-900 scale-110"
                        : "border-transparent",
                    )}
                    style={{ backgroundColor: c.value }}
                    onClick={() => setValue("color", c.value)}
                  />
                ))}
              </div>
            </div>
          </div>

          <hr className="border-gray-100" />

          {/* Recurrence */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-900">Recurrence</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Type *</Label>
                <Controller
                  control={control}
                  name="recurrenceRule.type"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {RECURRENCE_OPTIONS.map((o) => (
                          <SelectItem key={o.value} value={o.value}>
                            {o.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              {recurrenceType === "daily" && (
                <div className="space-y-1.5">
                  <Label htmlFor="interval">Repeat every (days)</Label>
                  <Input
                    id="interval"
                    type="number"
                    min={1}
                    {...register("recurrenceRule.interval", {
                      valueAsNumber: true,
                    })}
                  />
                </div>
              )}
            </div>

            {(recurrenceType === "weekly" || recurrenceType === "custom") && (
              <div className="space-y-1.5">
                <Label>Days of week *</Label>
                <div className="flex flex-wrap gap-2">
                  {WEEKDAYS.map((d) => (
                    <button
                      key={d.value}
                      type="button"
                      onClick={() => toggleWeekDay(d.value)}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors",
                        selectedWeekDays?.includes(d.value)
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-white text-gray-600 border-gray-200 hover:border-blue-300",
                      )}
                    >
                      {d.label.slice(0, 3)}
                    </button>
                  ))}
                </div>
                {recurrenceErrors?.weekDays && (
                  <p className="text-xs text-red-500">
                    {recurrenceErrors.weekDays.message}
                  </p>
                )}
              </div>
            )}

            {recurrenceType === "monthly" && (
              <div className="space-y-1.5">
                <Label>Days of month *</Label>
                <div className="grid grid-cols-7 gap-1.5">
                  {MONTH_DAYS.map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleMonthDay(day)}
                      className={cn(
                        "h-8 w-full rounded text-xs font-medium border transition-colors",
                        selectedMonthDays?.includes(day)
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-white text-gray-600 border-gray-200 hover:border-blue-300",
                      )}
                    >
                      {day}
                    </button>
                  ))}
                </div>
                {recurrenceErrors?.monthDays && (
                  <p className="text-xs text-red-500">
                    {recurrenceErrors.monthDays.message}
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="startDate">Start Date *</Label>
                <Input
                  id="startDate"
                  type="date"
                  {...register("recurrenceRule.startDate")}
                />
                {recurrenceErrors?.startDate && (
                  <p className="text-xs text-red-500">
                    {recurrenceErrors.startDate.message}
                  </p>
                )}
              </div>
              {recurrenceType !== "none" && (
                <div className="space-y-1.5">
                  <Label htmlFor="endDate">End Date</Label>
                  <Input
                    id="endDate"
                    type="date"
                    {...register("recurrenceRule.endDate")}
                  />
                  {recurrenceErrors?.endDate && (
                    <p className="text-xs text-red-500">
                      {recurrenceErrors.endDate.message}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          <hr className="border-gray-100" />

          {/* Time Slots */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-900">
                Time Slots *
              </h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-1.5 h-7 text-xs"
                onClick={() =>
                  appendSlot({ startTime: "09:00", endTime: "10:00" })
                }
              >
                <Plus className="h-3 w-3" />
                Add Slot
              </Button>
            </div>
            <div className="space-y-2">
              {timeSlotFields.map((field, index) => (
                <div key={field.id} className="flex items-center gap-2">
                  <div className="flex items-center gap-2 flex-1">
                    <Input
                      type="time"
                      {...register(
                        `recurrenceRule.timeSlots.${index}.startTime`,
                      )}
                      className="flex-1"
                    />
                    <span className="text-muted-foreground text-sm flex-shrink-0">
                      to
                    </span>
                    <Input
                      type="time"
                      {...register(`recurrenceRule.timeSlots.${index}.endTime`)}
                      className="flex-1"
                    />
                  </div>
                  {timeSlotFields.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-gray-400 hover:text-red-600 hover:bg-red-50 flex-shrink-0"
                      onClick={() => removeSlot(index)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Active */}
          <div className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-gray-900">Active</p>
              <p className="text-xs text-muted-foreground">
                Inactive schedules are hidden from the calendar
              </p>
            </div>
            <Switch
              checked={isActiveVal}
              onCheckedChange={(v) => setValue("isActive", v)}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={mutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  {isEdit ? "Saving..." : "Creating..."}
                </span>
              ) : isEdit ? (
                "Save Changes"
              ) : (
                "Create Schedule"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
