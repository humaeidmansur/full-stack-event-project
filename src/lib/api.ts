export interface TravelEvent {
  startDate: string;
  [key: string]: unknown;
}

export async function getAllUpcomingEvents(): Promise<TravelEvent[]> {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await fetch(`${API_URL}/events`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch travel events");
  }

  const data = await response.json();

  // Support both array and object API responses
  const events: TravelEvent[] = Array.isArray(data)
    ? data
    : data.events || [];

  // Show only upcoming events
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return events.filter(
    (event) => new Date(event.startDate) >= today
  );
}