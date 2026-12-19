export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.path}` });
}

export function errorHandler(error, _req, res, _next) {
  if (res.headersSent) return;
  if (error instanceof SyntaxError && error.status === 400 && Object.hasOwn(error, 'body')) {
    return res.status(400).json({ message: 'Request body must contain valid JSON' });
  }
  if (error.status === 413 || error.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request body is too large' });
  }
  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: 'Invalid data', errors: Object.values(error.errors).map((item) => item.message) });
  }
  if (error.code === 11000) {
    return res.status(409).json({ message: 'A record with that value already exists' });
  }
  console.error(error);
  return res.status(error.statusCode || 500).json({
    message: error.statusCode ? error.message : 'An unexpected server error occurred'
  });
}
