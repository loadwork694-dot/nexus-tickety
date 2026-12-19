export function validateObjectId(req, res, next) {
  if (!/^[0-9a-fA-F]{24}$/.test(req.params.id || '')) {
    return res.status(400).json({ message: 'Invalid record ID' });
  }
  return next();
}
