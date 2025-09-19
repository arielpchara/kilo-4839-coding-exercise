import { Autocomplete } from "@/app/interfaces/Autocomplete";
import { Review } from "@/app/interfaces/Review";
import { apiHost } from "@/constants";

function apiUrl(path: string): URL {
  return new URL(`${apiHost}${path}`);
}

export async function fetchAutocomplete(
  query: string,
): Promise<Autocomplete[]> {
  if (!query) return [];
  const url = apiUrl(`/autocomplete`);
  url.searchParams.append("q", query);
  const response = await fetch(url);
  if (!response.ok) {
    console.error("Failed to fetch college names:", response.statusText);
    return [];
  }
  const data = await response.json();
  return data;
}

export async function fetchCollegeByUuid(
  uuid: string,
): Promise<Review[] | null> {
  if (!uuid) return null;
  const url = apiUrl(`/reviews`);
  url.searchParams.append("college", uuid);
  const response = await fetch(url);
  if (!response.ok) {
    console.error("Failed to fetch review by UUID:", response.statusText);
    return null;
  }
  const data = await response.json();
  return data;
}
