interface OrderTrackingInfoProps {
  trackingNumber: string;
  trackingCompany: string | null;
  trackingUrl: string | null;
}

export function OrderTrackingInfo({ trackingNumber, trackingCompany, trackingUrl }: OrderTrackingInfoProps) {
  return (
    <p className="mt-1 text-xs text-blue-400">
      Tracking: {trackingCompany ? `${trackingCompany} · ` : ""}
      {trackingUrl ? (
        <a
          href={trackingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-blue-300"
        >
          {trackingNumber}
        </a>
      ) : (
        trackingNumber
      )}
    </p>
  );
}
