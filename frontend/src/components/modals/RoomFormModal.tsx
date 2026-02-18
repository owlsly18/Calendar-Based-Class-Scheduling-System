import { useEffect, useState, KeyboardEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { X, Plus } from "lucide-react";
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
import { Switch } from "@/components/ui/switch";
import { roomsApi } from "@/api/rooms";
import { Room } from "@/types";
import { CreateRoomSchema, CreateRoomInput } from "@/lib/validations";
import { toast } from "@/components/ui/toaster";
import { extractErrorMessage, extractFieldErrors } from "@/api/client";

interface RoomFormModalProps {
  open: boolean;
  onClose: () => void;
  room?: Room | null;
}

export default function RoomFormModal({
  open,
  onClose,
  room,
}: RoomFormModalProps) {
  const queryClient = useQueryClient();
  const isEdit = !!room;
  const [facilityInput, setFacilityInput] = useState("");
  const [facilities, setFacilities] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<CreateRoomInput>({
    resolver: zodResolver(CreateRoomSchema),
    defaultValues: {
      name: "",
      capacity: 30,
      location: "",
      facilities: [],
      isActive: true,
    },
  });

  useEffect(() => {
    if (open) {
      const f = room?.facilities ?? [];
      setFacilities(f);
      if (room) {
        reset({
          name: room.name,
          capacity: room.capacity,
          location: room.location ?? "",
          facilities: f,
          isActive: room.isActive,
        });
      } else {
        setFacilities([]);
        reset({
          name: "",
          capacity: 30,
          location: "",
          facilities: [],
          isActive: true,
        });
      }
    }
  }, [open, room, reset]);

  const addFacility = () => {
    const trimmed = facilityInput.trim();
    if (trimmed && !facilities.includes(trimmed)) {
      const updated = [...facilities, trimmed];
      setFacilities(updated);
      setValue("facilities", updated);
      setFacilityInput("");
    }
  };

  const removeFacility = (f: string) => {
    const updated = facilities.filter((x) => x !== f);
    setFacilities(updated);
    setValue("facilities", updated);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addFacility();
    }
  };

  const mutation = useMutation({
    mutationFn: (data: CreateRoomInput) =>
      isEdit ? roomsApi.update(room!._id, data) : roomsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      toast({
        title: isEdit ? "Room Updated" : "Room Created",
        description: isEdit
          ? "Details saved successfully"
          : "Added successfully",
        variant: "success",
      });
      onClose();
    },
    onError: (err) => {
      const fieldErrors = extractFieldErrors(err);
      if (fieldErrors.length > 0) {
        fieldErrors.forEach(({ field, message }) =>
          setError(field as keyof CreateRoomInput, { message }),
        );
      } else {
        toast({
          title: "Failed",
          description: extractErrorMessage(err),
          variant: "destructive",
        });
      }
    },
  });

  const isActiveVal = watch("isActive");

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Room" : "Add Room"}</DialogTitle>
        </DialogHeader>
        <form
          onSubmit={handleSubmit((d) => mutation.mutate(d))}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="room-name">Room Name *</Label>
              <Input
                id="room-name"
                {...register("name")}
                placeholder="Room A101"
              />
              {errors.name && (
                <p className="text-xs text-red-500">{errors.name.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="capacity">Capacity *</Label>
              <Input
                id="capacity"
                type="number"
                min={1}
                {...register("capacity", { valueAsNumber: true })}
              />
              {errors.capacity && (
                <p className="text-xs text-red-500">
                  {errors.capacity.message}
                </p>
              )}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              {...register("location")}
              placeholder="Building B, Floor 2"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Facilities</Label>
            <div className="flex gap-2">
              <Input
                value={facilityInput}
                onChange={(e) => setFacilityInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Projector, AC, Whiteboard..."
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={addFacility}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {facilities.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {facilities.map((f) => (
                  <span
                    key={f}
                    className="inline-flex items-center gap-1 bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full"
                  >
                    {f}
                    <button
                      type="button"
                      onClick={() => removeFacility(f)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-gray-900">Active</p>
              <p className="text-xs text-muted-foreground">
                Inactive rooms cannot be scheduled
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
                "Add Room"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
