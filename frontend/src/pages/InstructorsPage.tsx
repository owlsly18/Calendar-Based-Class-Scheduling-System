import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Users,
  Mail,
  Phone,
  BookOpen,
} from "lucide-react";
import { instructorsApi } from "@/api/instructors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import InstructorFormModal from "@/components/modals/InstructorFormModal";
import DeleteConfirmModal from "@/components/modals/DeleteConfirmModal";
import { Instructor } from "@/types";
import { toast } from "@/components/ui/toaster";
import { extractErrorMessage } from "@/api/client";

function InstructorCard({
  instructor,
  onEdit,
  onDelete,
}: {
  instructor: Instructor;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const initials = instructor.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <Card className="hover:shadow-md transition-shadow bg-white">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-sm text-gray-900 truncate">
                {instructor.name}
              </h3>
              {instructor.specialization && (
                <p className="text-xs text-muted-foreground truncate">
                  {instructor.specialization}
                </p>
              )}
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

        <div className="mt-3 space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Mail className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
            <span className="truncate">{instructor.email}</span>
          </div>
          {instructor.phone && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Phone className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
              <span>{instructor.phone}</span>
            </div>
          )}
          {instructor.bio && (
            <p className="text-xs text-muted-foreground line-clamp-2 mt-2">
              {instructor.bio}
            </p>
          )}
        </div>

        <div className="mt-3">
          <Badge
            variant={instructor.isActive ? "success" : "secondary"}
            className="text-xs"
          >
            {instructor.isActive ? "Active" : "Inactive"}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}

export default function InstructorsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editInstructor, setEditInstructor] = useState<Instructor | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Instructor | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["instructors", page, search],
    queryFn: () =>
      instructorsApi.getAll({ page, limit: 12, search: search || undefined }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => instructorsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["instructors"] });
      toast({
        title: "Instructor Deleted",
        description: "Instructor removed successfully",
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
          <h2 className="text-xl font-semibold text-gray-900">Instructors</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {data?.pagination?.total ?? 0} total instructors
          </p>
        </div>
        <Button
          onClick={() => {
            setEditInstructor(null);
            setShowForm(true);
          }}
          className="gap-1.5"
        >
          <Plus className="h-4 w-4" />
          Add Instructor
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Search instructors..."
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
              <Users className="h-12 w-12 mx-auto mb-3 opacity-20" />
              <p className="text-base font-medium">No instructors found</p>
              <p className="text-sm mt-1">
                Add your first instructor to get started
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.data.map((instructor) => (
                <InstructorCard
                  key={instructor._id}
                  instructor={instructor}
                  onEdit={() => {
                    setEditInstructor(instructor);
                    setShowForm(true);
                  }}
                  onDelete={() => setDeleteTarget(instructor)}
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

      <InstructorFormModal
        open={showForm}
        onClose={() => {
          setShowForm(false);
          setEditInstructor(null);
        }}
        instructor={editInstructor}
      />

      <DeleteConfirmModal
        open={!!deleteTarget}
        title="Delete Instructor"
        description={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        isLoading={deleteMutation.isPending}
        onConfirm={() =>
          deleteTarget && deleteMutation.mutate(deleteTarget._id)
        }
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
