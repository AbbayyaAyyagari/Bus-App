// Vercel function: save as api/ask.js
module.exports = async (req, res) => {
  try {
    const { q, places = [] } = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    if (!q || q.length > 300) return res.status(400).json({});
    const prompt = 'Read this Telangana bus question (Telugu, English or mixed). Reply with JSON only: ' +
      '{"intent":"next|last|all|fare|stops|num|help|track|other","place":"' + places.join('|') + '|none"}. ' +
      'place is the destination. Use none if the journey is in the reverse direction or not listed. Question: ' + q;
    const out = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json' } })
    });
    const data = await out.json();
    return res.status(200).send(data.candidates[0].content.parts[0].text);
  } catch (e) {
    return res.status(500).json({});
  }
};
