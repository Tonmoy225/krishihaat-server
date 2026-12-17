export function notFound(req, res) {
  res.status(404).send({ message: 'Route not found' });
}

export function errorHandler(err, req, res, next) {
  console.error(err);
  if (err.code === 11000) return res.status(409).send({ message: 'Already exists' });
  res.status(err.status || 500).send({ message: err.message || 'Server error' });
}