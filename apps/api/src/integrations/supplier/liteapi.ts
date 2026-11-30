import { z } from "zod";

const Money = z.object({ amount: z.number(), currency: z.string() });

export const LiteRate = z.object({
  rateId: z.string(),
  name: z.string(),
  boardName: z.string().optional(),
  retailRate: z.object({
    total: z.array(Money).min(1),
    initialPrice: z.array(Money).optional(),
    suggestedSellingPrice: z.array(Money).optional(),
  }),
  cancellationPolicies: z.object({
    refundableTag: z.string(),
    cancelPolicyInfos: z.array(z.object({ cancelTime: z.string() }).loose()).default([]),
  }),
});

export const LiteRatesResponse = z.union([
  z.object({ error: z.object({ code: z.union([z.number(), z.string()]), description: z.string().optional() }) }),
  z.object({
    data: z.array(
      z.object({
        hotelId: z.string(),
        roomTypes: z.array(z.object({ offerId: z.string(), rates: z.array(LiteRate).min(1) })),
      }),
    ),
  }),
]);
export type LiteRatesResponse = z.infer<typeof LiteRatesResponse>;

export enum RefundableTag { Refundable = "RFN", NonRefundable = "NRFN" }
