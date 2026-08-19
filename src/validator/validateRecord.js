const bookSchema = require('./bookSchema');

function validateRecord(record) {
  const result = bookSchema.safeParse(record);

  if (result.success) {
    return { valid: true, data: result.data };
  }

  const reason = result.error.issues
    .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
    .join('; ');

  return { valid: false, reason };
}

module.exports = validateRecord;