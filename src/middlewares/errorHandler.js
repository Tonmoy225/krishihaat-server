export function notFound(req, res) {
  res.status(404).send({ message: 'Route not found' });
}

export function errorHandler(err, req, res, next) {
  if (err.name === 'CastError') return res.status(404).send({ message: 'Not found' });
  if (err.name === 'ValidationError') return res.status(400).send({ message: err.message });
  if (err.code === 11000) return res.status(409).send({ message: 'Already exists' });
  if (!err.status) console.error(err);
  res.status(err.status || 500).send({ message: err.message || 'Server error' });
}