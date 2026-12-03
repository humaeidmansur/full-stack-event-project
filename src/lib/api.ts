export interface TravelEvent {
  _id: string;
  title: string;
  country: string;
  location: string;
  startDate: string;
  endDate: string;
  eventType: string;
  thumbnail: string;
  description: string;
  maxParticipants: number;
  createdAt: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function getUpcomingEvents(): Promise<TravelEvent[]> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await fetch(`${API_URL}/events?limit=6`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Failed to fetch upcoming events");
  }

  return response.json();
}