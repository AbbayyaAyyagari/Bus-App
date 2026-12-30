const fs = require('fs');
const path = require('path');

module.exports = (req, res) => {
  try {
    const filePath = path.join(process.cwd(), 'data', 'stops.txt');

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        error: 'GTFS stops data not found'
      });
    }

    const csv = fs.readFileSync(filePath, 'utf8');
    const lines = csv.split(/\r?\n/);

    const headers = lines[0].split(',');
    const stopNameIndex = headers.indexOf('stop_name');
    const stopIdIndex = headers.indexOf('stop_id');

    const query = String(req.query.q || '').toLowerCase().trim();

    if (!query) {
      return res.status(400).json({
        error: 'Please enter a stop name'
      });
    }

    const results = [];

    for (let i = 1; i < lines.length; i++) {
      if (!lines[i]) continue;

      const columns = lines[i].split(',');
      const name = columns[stopNameIndex];

      if (name && name.toLowerCase().includes(query)) {
        results.push({
          stop_id: columns[stopIdIndex],
          stop_name: name
        });
      }

      if (results.length >= 20) break;
    }

    return res.status(200).json({ results });

  } catch (error) {
    return res.status(500).json({
      error: 'Unable to search bus stops'
    });
  }
};
