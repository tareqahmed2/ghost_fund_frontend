const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export async function uploadExcel(file) {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_BASE}/api/upload-excel`, {
    method: 'POST',
    body: formData,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Upload failed');
  }

  return data;
}

export async function fetchAllUsers() {
  const res = await fetch(`${API_BASE}/api/all-users`);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to fetch users');
  }
  return data;
}

export async function fetchUserDetails(phone) {
  const res = await fetch(`${API_BASE}/api/user/${encodeURIComponent(phone)}`);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Failed to fetch user details');
  }
  return data;
}
