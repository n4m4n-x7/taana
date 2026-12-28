export type OrderStatus =
  | "DRAFT"
  | "REQUESTED"
  | "UNDER_REVIEW"
  | "QUOTED"
  | "ACCEPTED"
  | "IN_PRODUCTION"
  | "QUALITY_CHECK"
  | "PACKED"
  | "DISPATCHED"
  | "DELIVERED"
  | "CANCELLED"
  | "DISPUTED";

export type UserRole = "BUYER" | "ARTISAN" | "COOPERATIVE" | "REVIEWER" | "ADMIN";

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { labelEn: string; labelHi: string; stepIndex: number; tone: string }
> = {
  DRAFT: { labelEn: "Draft", labelHi: "मसौदा", stepIndex: 0, tone: "neutral" },
  REQUESTED: { labelEn: "Requested", labelHi: "अनुरोधित", stepIndex: 1, tone: "neutral" },
  UNDER_REVIEW: { labelEn: "Under Review", labelHi: "समीक्षाधीन", stepIndex: 2, tone: "info" },
  QUOTED: { labelEn: "Quoted", labelHi: "कोटेशन भेजा गया", stepIndex: 3, tone: "info" },
  ACCEPTED: { labelEn: "Accepted", labelHi: "स्वीकृत", stepIndex: 4, tone: "forest" },
  IN_PRODUCTION: { labelEn: "In Production", labelHi: "उत्पादन जारी", stepIndex: 5, tone: "brass" },
  QUALITY_CHECK: { labelEn: "Quality Check", labelHi: "गुणवत्ता जांच", stepIndex: 6, tone: "brass" },
  PACKED: { labelEn: "Packed", labelHi: "पैक किया गया", stepIndex: 7, tone: "forest" },
  DISPATCHED: { labelEn: "Dispatched", labelHi: "भेज दिया गया", stepIndex: 8, tone: "forest" },
  DELIVERED: { labelEn: "Delivered", labelHi: "डिलीवर हुआ", stepIndex: 9, tone: "verified" },
  CANCELLED: { labelEn: "Cancelled", labelHi: "रद्द", stepIndex: -1, tone: "terracotta" },
  DISPUTED: { labelEn: "Disputed", labelHi: "विवादित", stepIndex: -1, tone: "terracotta" },
};

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  DRAFT: ["REQUESTED", "CANCELLED"],
  REQUESTED: ["UNDER_REVIEW", "QUOTED", "ACCEPTED", "CANCELLED"],
  UNDER_REVIEW: ["QUOTED", "ACCEPTED", "CANCELLED"],
  QUOTED: ["ACCEPTED", "UNDER_REVIEW", "CANCELLED"],
  ACCEPTED: ["IN_PRODUCTION", "CANCELLED", "DISPUTED"],
  IN_PRODUCTION: ["QUALITY_CHECK", "DISPUTED", "CANCELLED"],
  QUALITY_CHECK: ["IN_PRODUCTION", "PACKED", "DISPUTED"],
  PACKED: ["DISPATCHED", "DISPUTED"],
  DISPATCHED: ["DELIVERED", "DISPUTED"],
  DELIVERED: ["DISPUTED"],
  CANCELLED: [],
  DISPUTED: ["UNDER_REVIEW", "QUALITY_CHECK", "CANCELLED", "DELIVERED"],
};

const ROLE_CAN_MOVE_TO: Record<UserRole, OrderStatus[]> = {
  BUYER: ["REQUESTED", "ACCEPTED", "DELIVERED", "CANCELLED", "DISPUTED"],
  ARTISAN: ["IN_PRODUCTION", "QUALITY_CHECK", "PACKED", "DISPATCHED"],
  COOPERATIVE: [
    "UNDER_REVIEW",
    "QUOTED",
    "ACCEPTED",
    "IN_PRODUCTION",
    "QUALITY_CHECK",
    "PACKED",
    "DISPATCHED",
    "DELIVERED",
    "CANCELLED",
    "DISPUTED",
  ],
  REVIEWER: ["UNDER_REVIEW", "QUALITY_CHECK", "DISPUTED"],
  ADMIN: [
    "DRAFT",
    "REQUESTED",
    "UNDER_REVIEW",
    "QUOTED",
    "ACCEPTED",
    "IN_PRODUCTION",
    "QUALITY_CHECK",
    "PACKED",
    "DISPATCHED",
    "DELIVERED",
    "CANCELLED",
    "DISPUTED",
  ],
};

export function canTransitionOrder(
  from: OrderStatus,
  to: OrderStatus,
  role: UserRole
): { allowed: boolean; reason?: string } {
  if (from === to) {
    return { allowed: false, reason: `Order is already in ${from} state.` };
  }
  const nextStates = ALLOWED_TRANSITIONS[from] ?? [];
  if (!nextStates.includes(to)) {
    return {
      allowed: false,
      reason: `Cannot transition order from ${from} to ${to}. Allowed next stages: ${
        nextStates.length > 0 ? nextStates.join(", ") : "none"
      }.`,
    };
  }
  const roleAllowed = ROLE_CAN_MOVE_TO[role] ?? [];
  if (!roleAllowed.includes(to)) {
    return {
      allowed: false,
      reason: `Role ${role} is not authorized to move an order to ${to}.`,
    };
  }
  // Buyers cannot cancel once dispatched or delivered
  if (role === "BUYER" && to === "CANCELLED" && !["DRAFT", "REQUESTED", "UNDER_REVIEW", "QUOTED", "ACCEPTED"].includes(from)) {
    return {
      allowed: false,
      reason: "Buyers can only cancel orders before active production finishes.",
    };
  }
  return { allowed: true };
}

export function getAllowedNextStates(from: OrderStatus, role: UserRole): OrderStatus[] {
  return (ALLOWED_TRANSITIONS[from] ?? []).filter((to) => canTransitionOrder(from, to, role).allowed);
}
