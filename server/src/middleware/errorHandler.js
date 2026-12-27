export function notFoundHandler(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, req, res, next) {
  // A response already in progress cannot be replaced, so let Express close it.
  if (res.headersSent) {
    return next(err);
  }

  const status = err.status >= 400 && err.status < 600 ? err.status : 500;

  if (status >= 500) {
    console.error(err);
    return res.status(status).json({ error: 'Internal server error' });
  }

  const message = err.type === 'entity.parse.failed' ? 'Invalid JSON in request body' : err.message;
  res.status(status).json({ error: message });
}
