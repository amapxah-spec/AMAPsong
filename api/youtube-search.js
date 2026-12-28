export default async function handler(req, res) {
  const query = typeof req.query?.q === 'string' ? req.query.q.trim() : '';
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) return res.status(503).json({ error: 'Set YOUTUBE_API_KEY in Vercel Environment Variables.' });
  if (!query || query.length > 120) return res.status(400).json({ error: 'Invalid search query.' });
  try {
    const params = new URLSearchParams({ part: 'snippet', type: 'video', maxResults: '12', q: query, key, videoEmbeddable: 'true', safeSearch: 'moderate' });
    const response = await fetch('https://www.googleapis.com/youtube/v3/search?' + params.toString());
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data.error?.message || 'YouTube API request failed.' });
    const items = (data.items || []).map(item => ({ id: item.id.videoId, title: item.snippet.title, channel: item.snippet.channelTitle, thumbnail: item.snippet.thumbnails?.medium?.url || item.snippet.thumbnails?.default?.url || '' }));
    return res.status(200).json({ items });
  } catch { return res.status(502).json({ error: 'Unable to reach YouTube.' }); }
}
