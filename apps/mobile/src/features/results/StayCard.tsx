import { Image } from "expo-image";
import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { staySaving } from "@wayfin/core";
import type { StayOffer } from "@wayfin/types";
import { Tag } from "@/components/Chip";
import { RefundTag, TicketStub } from "@/components/Price";
import { useT } from "@/prefs";
import { colors, s, space } from "@/theme";

export const Stars = ({ count }: { count: number }) => {
  const t = useT();
  return <Text style={styles.stars} accessibilityLabel={t("hotel.stars", { count })}>{"★".repeat(count)}</Text>;
};

export const StayCard = memo(({ offer, member, onOpen }: { offer: StayOffer; member: boolean; onOpen: (hotelId: string) => void }) => {
  const t = useT();
  const saving = staySaving(offer.best);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={offer.hotel.name} onPress={() => onOpen(offer.hotel.id)} style={s.card}>
      <Image source={offer.hotel.images[0]} style={styles.image} contentFit="cover" transition={200} accessibilityIgnoresInvertColors />
      {saving > 0 && <View style={styles.badge}><Tag label={t("price.membersSave", { percent: saving })} background={colors.accent} color={colors.surface} /></View>}
      <View style={styles.body}>
        <View style={styles.info}>
          <Text style={s.strong}>{offer.hotel.name}</Text>
          <Stars count={offer.hotel.stars} />
          <Text style={s.muted}>{offer.best.roomName}</Text>
          <RefundTag refundable={offer.best.refundable} />
        </View>
        <TicketStub publicTotal={offer.best.publicTotal} memberTotal={offer.best.memberTotal} member={member} />
      </View>
    </Pressable>
  );
});

export const StayCardSkeleton = () => (
  <View style={[s.card, styles.skeleton]} importantForAccessibility="no-hide-descendants"><View style={styles.image} /></View>
);

const styles = StyleSheet.create({
  image: { width: "100%", aspectRatio: 2, backgroundColor: colors.line },
  badge: { position: "absolute", top: space.md, start: space.md },
  body: { flexDirection: "row" },
  info: { flex: 1, padding: space.md, gap: space.xs },
  stars: { color: colors.star, textAlign: "left" },
  skeleton: { height: 260, opacity: 0.6 },
});
