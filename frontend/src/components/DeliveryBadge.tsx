interface DeliveryBadgeProps {
  includesDelivery: boolean;
}

export function DeliveryBadge({ includesDelivery }: DeliveryBadgeProps) {
  return includesDelivery ? (
    <span className="badge badge--delivery">🚚 Incluye delivery</span>
  ) : (
    <span className="badge badge--pickup">Sin delivery</span>
  );
}
