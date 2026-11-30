import { StyleSheet, Text, View } from "react-native";
import { savingPercent } from "@wayfin/core";
import { useMoney, useT } from "@/prefs";
import { colors, font, s, space } from "@/theme";
import { Tag } from "./Chip";

export const RefundTag = ({ refundable }: { refundable: boolean }) => {
  const t = useT();
  return refundable
    ? <Tag label={t("price.refundable")} background={colors.successSoft} color={colors.successInk} />
    : <Tag label={t("price.nonRefundable")} background={colors.dangerSoft} color={colors.dangerInk} />;
};

export const TicketStub = ({ publicTotal, memberTotal, member }: { publicTotal: number; memberTotal?: number; member?: boolean }) => {
  const t = useT();
  const money = useMoney();
  const price = memberTotal ?? (member ? publicTotal : undefined);
  return (
    <View style={styles.stub}>
      {price !== publicTotal && <Text style={[s.muted, styles.struck]}>{money(publicTotal)}</Text>}
      {price === undefined ? (
        <Text style={styles.reveal}>🔒 {t("price.reveal")}</Text>
      ) : (
        <>
          <Text style={styles.price}>{money(price)}</Text>
          {memberTotal !== undefined && <Text style={styles.small}>{t("price.off", { percent: savingPercent(publicTotal, memberTotal) })}</Text>}
        </>
      )}
      <Text style={styles.small}>{t("price.total")}</Text>
    </View>
  );
};

export const PriceTotal = ({ total, publicTotal }: { total: number; publicTotal?: number }) => {
  const money = useMoney();
  return (
    <View style={s.row}>
      {publicTotal !== undefined && publicTotal > total && <Text style={[s.muted, styles.struck]}>{money(publicTotal)}</Text>}
      <Text style={styles.total}>{money(total)}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  stub: { width: 112, alignItems: "center", justifyContent: "center", padding: space.md, gap: 2, backgroundColor: colors.accentSoft, borderStartWidth: 2, borderStyle: "dashed", borderColor: colors.accent },
  struck: { textDecorationLine: "line-through" },
  reveal: { fontSize: font.small, fontWeight: "700", color: colors.accent, textAlign: "center" },
  price: { fontSize: font.heading, fontWeight: "700", color: colors.brand },
  small: { fontSize: 10, color: colors.inkMuted, textAlign: "center" },
  total: { fontSize: font.heading, fontWeight: "700", color: colors.ink },
});
