import {
  CalendarDays,
  Clock,
  User,
  Building2,
  Tag,
  AlignLeft,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Occurrence } from "@/types";
import { formatDate, formatTime, getRecurrenceLabel } from "@/lib/utils";

interface OccurrenceDetailModalProps {
  open: boolean;
  occurrence: Occurrence | null;
  onClose: () => void;
}

export default function OccurrenceDetailModal({
  open,
  occurrence,
  onClose,
}: OccurrenceDetailModalProps) {
  if (!occurrence) return null;
  const colorDot = occurrence.color ?? "#6366f1";

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: `${colorDot}22` }}
            >
              <CalendarDays className="h-5 w-5" style={{ color: colorDot }} />
            </div>
            <DialogTitle className="leading-tight">
              {occurrence.title}
            </DialogTitle>
          </div>
        </DialogHeader>

        <div className="space-y-3 py-1">
          {occurrence.description && (
            <div className="flex items-start gap-3 text-sm">
              <AlignLeft className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
              <p className="text-muted-foreground leading-relaxed">
                {occurrence.description}
              </p>
            </div>
          )}
          <div className="flex items-center gap-3 text-sm">
            <CalendarDays className="h-4 w-4 text-gray-400 flex-shrink-0" />
            <span className="text-gray-700 font-medium">
              {formatDate(occurrence.date)}
            </span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Clock className="h-4 w-4 text-gray-400 flex-shrink-0" />
            <span className="text-gray-700">
              {formatTime(occurrence.startTime)} –{" "}
              {formatTime(occurrence.endTime)}
            </span>
          </div>
          {occurrence.instructor && (
            <div className="flex items-center gap-3 text-sm">
              <User className="h-4 w-4 text-gray-400 flex-shrink-0" />
              <span className="text-gray-700">
                {occurrence.instructor.name}
              </span>
            </div>
          )}
          {occurrence.room && (
            <div className="flex items-center gap-3 text-sm">
              <Building2 className="h-4 w-4 text-gray-400 flex-shrink-0" />
              <span className="text-gray-700">{occurrence.room.name}</span>
              {occurrence.room.capacity && (
                <span className="text-muted-foreground text-xs">
                  (cap. {occurrence.room.capacity})
                </span>
              )}
            </div>
          )}
          <div className="flex items-center gap-3 text-sm">
            <Tag className="h-4 w-4 text-gray-400 flex-shrink-0" />
            <Badge variant="secondary" className="text-xs">
              {getRecurrenceLabel(occurrence.recurrenceType)}
            </Badge>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
