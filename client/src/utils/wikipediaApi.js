const WIKIPEDIA_API_URL = "https://en.wikipedia.org/w/rest.php/v1/search/page";

export async function searchWikipedia(searchTerm) {
  const query = searchTerm.trim();

  if (!query) {
    return [];
  }

  const response = await fetch(
    `${WIKIPEDIA_API_URL}?q=${encodeURIComponent(query)}&limit=5`,
  );

  if (!response.ok) {
    throw new Error("Failed to retrieve Wikipedia articles.");
  }

  const data = await response.json();

  return data.pages.map((page) => ({
    id: page.id,
    title: page.title,
    description: page.description || "No description available.",
    url: `https://en.wikipedia.org/wiki/${encodeURIComponent(page.key)}`,
  }));
}
