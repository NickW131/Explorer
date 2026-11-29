const API_URL = "http://localhost:3003/api";

export async function createSubmission(submission) {
  const response = await fetch(`${API_URL}/submissions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(submission),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to submit website.");
  }

  return data;
}

export async function getSubmissions() {
  const response = await fetch(`${API_URL}/submissions`, {
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error("Failed to retrieve submissions.");
  }

  return await response.json();
}

export async function getSubmission(id) {
  const response = await fetch(`${API_URL}/submissions/${id}`, {
    credentials: "include",
  });

  if (response.status === 404) {
    throw new Error("Submission not found.");
  }

  if (!response.ok) {
    throw new Error("Failed to retrieve submission.");
  }

  return await response.json();
}

export async function updateSubmission(id, submission) {
  const response = await fetch(`${API_URL}/submissions/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(submission),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to update submission.");
  }

  return data;
}

export async function approveSubmission(id, submission) {
  const response = await fetch(`${API_URL}/submissions/${id}/approve`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(submission),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to approve submission.");
  }

  return data;
}

export async function rejectSubmission(id) {
  const response = await fetch(`${API_URL}/submissions/${id}/reject`, {
    method: "POST",
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Failed to reject submission.");
  }

  return data;
}
