
const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:1337'
).replace(/\/$/, '');

export default API_URL;

export async function fetchBlogs({ signal } = {}) {
  const query = new URLSearchParams({
    'fields[0]': 'Student_Name',
    'fields[1]': 'Course',
    'fields[2]': 'publishedAt',
    'sort[0]': 'publishedAt:desc',
    populate: '*',
  });

  const response = await fetch(
    `${API_URL}/api/blogs?${query}`,
    {
      headers: { Accept: 'application/json' },
      signal,
    }
  );

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(
      payload?.error?.message ||
      `Strapi request failed (${response.status}).`
    );
  }

  if (!Array.isArray(payload?.data)) {
    throw new Error('Strapi returned an unexpected response for Blogs.');
  }

  return payload.data;
}
