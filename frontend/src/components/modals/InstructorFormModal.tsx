import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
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
import { Switch } from "@/components/ui/switch";
import { instructorsApi } from "@/api/instructors";
import { Instructor } from "@/types";
import {
  CreateInstructorSchema,
  CreateInstructorInput,
} from "@/lib/validations";
import { toast } from "@/components/ui/toaster";
import { extractErrorMessage, extractFieldErrors } from "@/api/client";

interface InstructorFormModalProps {
  open: boolean;
  onClose: () => void;
  instructor?: Instructor | null;
}

export default function InstructorFormModal({
  open,
  onClose,
  instructor,
}: InstructorFormModalProps) {
  const queryClient = useQueryClient();
  const isEdit = !!instructor;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    formState: { errors },
  } = useForm<CreateInstructorInput>({
    resolver: zodResolver(CreateInstructorSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      specialization: "",
      bio: "",
      isActive: true,
    },
  });

  useEffect(() => {
    if (open) {
      if (instructor) {
        reset({
          name: instructor.name,
          email: instructor.email,
          phone: instructor.phone ?? "",
          specialization: instructor.specialization ?? "",
          bio: instructor.bio ?? "",
          isActive: instructor.isActive,
        });
      } else {
        reset({
          name: "",
          email: "",
          phone: "",
          specialization: "",
          bio: "",
          isActive: true,
        });
      }
    }
  }, [open, instructor, reset]);

  const mutation = useMutation({
    mutationFn: (data: CreateInstructorInput) =>
      isEdit
        ? instructorsApi.update(instructor!._id, data)
        : instructorsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["instructors"] });
      toast({
        title: isEdit ? "Instructor Updated" : "Instructor Created",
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
          setError(field as keyof CreateInstructorInput, { message }),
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
          <DialogTitle>
            {isEdit ? "Edit Instructor" : "Add Instructor"}
          </DialogTitle>
        </DialogHeader>
        <form
          onSubmit={handleSubmit((d) => mutation.mutate(d))}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                {...register("name")}
                placeholder="Dr. Jane Smith"
              />
              {errors.name && (
                <p className="text-xs text-red-500">{errors.name.message}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                {...register("email")}
                placeholder="jane@example.com"
              />
              {errors.email && (
                <p className="text-xs text-red-500">{errors.email.message}</p>
              )}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                {...register("phone")}
                placeholder="+1 234 567 8900"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="specialization">Specialization</Label>
              <Input
                id="specialization"
                {...register("specialization")}
                placeholder="Mathematics"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bio">Bio</Label>
            <Textarea
              id="bio"
              {...register("bio")}
              placeholder="Brief description..."
              rows={3}
              className="resize-none"
            />
          </div>
          <div className="flex items-center justify-between rounded-lg border border-gray-200 px-4 py-3">
            <div>
              <p className="text-sm font-medium text-gray-900">Active</p>
              <p className="text-xs text-muted-foreground">
                Inactive instructors cannot be assigned to classes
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
                "Add Instructor"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
