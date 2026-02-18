import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Building2,
  Users,
  MapPin,
} from "lucide-react";
import { roomsApi } from "@/api/rooms";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import RoomFormModal from "@/components/modals/RoomFormModal";
import DeleteConfirmModal from "@/components/modals/DeleteConfirmModal";
import { Room } from "@/types";
import { toast } from "@/components/ui/toaster";
import { extractErrorMessage } from "@/api/client";

function RoomCard({
  room,
  onEdit,
  onDelete,
}: {
  room: Room;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <Card className="hover:shadow-md transition-shadow bg-white">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center flex-shrink-0">
              <Building2 className="h-5 w-5 text-amber-600" />
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-sm text-gray-900 truncate">
                {room.name}
              </h3>
              <div className="flex items-center gap-1 mt-0.5">
                <Users className="h-3 w-3 text-gray-400" />
                <span className="text-xs text-muted-foreground">
                  Capacity: {room.capacity}
                </span>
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

        <div className="mt-3 space-y-2">
          {room.location && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 text-gray-400 flex-shrink-0" />
              <span className="truncate">{room.location}</span>
            </div>
          )}

          {room.facilities && room.facilities.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {room.facilities.map((f) => (
                <span
                  key={f}
                  className="bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full"
                >
                  {f}
                </span>
              ))}
            </div>
          )}

          <Badge
            variant={room.isActive ? "success" : "secondary"}
            className="text-xs"
          >
            {room.isActive ? "Available" : "Unavailable"}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}

export default function RoomsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editRoom, setEditRoom] = useState<Room | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Room | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["rooms", page, search],
    queryFn: () =>
      roomsApi.getAll({ page, limit: 12, search: search || undefined }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => roomsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      toast({
        title: "Room Deleted",
        description: "Room removed successfully",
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
          <h2 className="text-xl font-semibold text-gray-900">Rooms</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {data?.pagination?.total ?? 0} total rooms
          </p>
        </div>
        <Button
          onClick={() => {
            setEditRoom(null);
            setShowForm(true);
          }}
          className="gap-1.5"
        >
          <Plus className="h-4 w-4" />
          Add Room
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          placeholder="Search rooms..."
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
              <Building2 className="h-12 w-12 mx-auto mb-3 opacity-20" />
              <p className="text-base font-medium">No rooms found</p>
              <p className="text-sm mt-1">Add your first room to get started</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.data.map((room) => (
                <RoomCard
                  key={room._id}
                  room={room}
                  onEdit={() => {
                    setEditRoom(room);
                    setShowForm(true);
                  }}
                  onDelete={() => setDeleteTarget(room)}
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

      <RoomFormModal
        open={showForm}
        onClose={() => {
          setShowForm(false);
          setEditRoom(null);
        }}
        room={editRoom}
      />

      <DeleteConfirmModal
        open={!!deleteTarget}
        title="Delete Room"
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
