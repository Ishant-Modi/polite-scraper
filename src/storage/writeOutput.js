const fs = require('fs');
const path = require('path');
const settings = require('../config/settings');

function writeOutput(validRecords, invalidRecords) {
  fs.mkdirSync(settings.OUTPUT_DIR, { recursive: true });

  fs.writeFileSync(
    path.join(settings.OUTPUT_DIR, 'books.json'),
    JSON.stringify(validRecords, null, 2),
    'utf-8'
  );

  fs.writeFileSync(
    path.join(settings.OUTPUT_DIR, 'errors.json'),
    JSON.stringify(invalidRecords, null, 2),
    'utf-8'
  );
}

module.exports = writeOutput;