import { BookingStatus } from "@wayfin/types";
import type { MessageKey } from "@wayfin/i18n";
import { Tag } from "@/components/Chip";
import { useT } from "@/prefs";
import { colors } from "@/theme";

export const STATUS_KEYS: Record<BookingStatus, MessageKey> = {
  [BookingStatus.enum.confirmed]: "trip.statusConfirmed", [BookingStatus.enum.cancelled]: "trip.statusCancelled", [BookingStatus.enum.refunded]: "trip.statusRefunded",
};

export const BookingStatusTag = ({ status }: { status: BookingStatus }) => {
  const t = useT();
  const ok = status === BookingStatus.enum.confirmed;
  return <Tag label={t(STATUS_KEYS[status])} background={ok ? colors.successSoft : colors.line} color={ok ? colors.successInk : colors.inkMuted} />;
};
