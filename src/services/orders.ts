import type { Order, OrderStatus } from "@/types";
import { sleep } from "@/lib/format";

export const ORDER_STATUSES: { id: OrderStatus; label: string; description: string; icon: string }[] = [
  { id: "confirmed", label: "Order Confirmed", description: "Your order has been received", icon: "check-circle" },
  { id: "preparing", label: "Preparing", description: "Our bakers are mixing the dough", icon: "chef-hat" },
  { id: "glazed", label: "Freshly Glazed", description: "Glazed and cooling on the rack", icon: "sparkles" },
  { id: "packed", label: "Packed", description: "Boxed and ready for delivery", icon: "package" },
  { id: "out-for-delivery", label: "Out for Delivery", description: "On the way to you", icon: "truck" },
  { id: "delivered", label: "Delivered", description: "Enjoy your donuts!", icon: "heart" },
];

export function getStatusInfo(status: OrderStatus) {
  return ORDER_STATUSES.find((s) => s.id === status) ?? ORDER_STATUSES[0];
}

export function getStatusIndex(status: OrderStatus): number {
  return ORDER_STATUSES.findIndex((s) => s.id === status);
}

export function getNextStatus(status: OrderStatus): OrderStatus | null {
  const idx = getStatusIndex(status);
  if (idx < 0 || idx >= ORDER_STATUSES.length - 1) return null;
  return ORDER_STATUSES[idx + 1].id;
}

export function getTrackingProgress(status: OrderStatus): number {
  const idx = getStatusIndex(status);
  if (idx < 0) return 0;
  return Math.round(((idx + 1) / ORDER_STATUSES.length) * 100);
}

export async function simulateTrackingProgress(order: Order): Promise<Order> {
  const currentIdx = getStatusIndex(order.status);
  if (currentIdx >= ORDER_STATUSES.length - 1) return order;

  const nextStatus = ORDER_STATUSES[currentIdx + 1].id;
  const newTracking = [...order.tracking, nextStatus];

  return { ...order, status: nextStatus, tracking: newTracking };
}

export async function startTrackingSimulation(order: Order, onUpdate: (order: Order) => void): Promise<() => void> {
  let currentOrder = order;
  let stopped = false;

  const run = async () => {
    while (!stopped) {
      const nextIdx = getStatusIndex(currentOrder.status);
      if (nextIdx >= ORDER_STATUSES.length - 1) break;

      await sleep(3000 + Math.random() * 2000);

      if (stopped) break;

      currentOrder = await simulateTrackingProgress(currentOrder);
      onUpdate(currentOrder);
    }
  };

  run();

  return () => {
    stopped = true;
  };
}

export function formatOrderDate(date: string): string {
  return new Date(date).toLocaleDateString("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function canCancelOrder(status: OrderStatus): boolean {
  return ["confirmed", "preparing"].includes(status);
}

export function canReorder(status: OrderStatus): boolean {
  return true;
}