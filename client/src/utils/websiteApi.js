const API_URL = "http://localhost:3003/api";

export async function getWebsites() {
  const response = await fetch(`${API_URL}/websites`);

  if (!response.ok) {
    throw new Error("Failed to retrieve websites.");
  }

  return await response.json();
}

export async function getWebsite(id) {
  const response = await fetch(`${API_URL}/websites/${id}`);

  if (response.status === 404) {
    throw new Error("Website not found.");
  }

  if (!response.ok) {
    throw new Error("Failed to retrieve website.");
  }

  return await response.json();
}

export async function createWebsite(website) {
  const response = await fetch(`${API_URL}/websites`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(website),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to create website.");
  }

  return data;
}

export async function updateWebsite(id, website) {
  const response = await fetch(`${API_URL}/websites/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(website),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to update website.");
  }

  return data;
}

export async function deleteWebsite(id) {
  const response = await fetch(`${API_URL}/websites/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to delete website.");
  }

  return data;
}

export async function getCategories() {
  const response = await fetch(`${API_URL}/categories`);

  if (!response.ok) {
    throw new Error("Failed to retrieve categories.");
  }

  return await response.json();
}