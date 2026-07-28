import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";

interface Business {
  id: string;
  name: string;
  slug: string;
}

export function useActiveBusiness() {
  const { data, isLoading } = useQuery({
    queryKey: ["platform-me"],
    queryFn: () => api<{ businesses: Business[] }>("/platform/me")
  });

  const business = data?.businesses[0] ?? null;
  return { business, isLoading, businessId: business?.id ?? null };
}
