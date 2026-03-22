const errorHandler = (err, req, res, next) => {
  console.error(`[ERROR] ${req.method} ${req.path}:`, err.message);

  const isDev = process.env.NODE_ENV === "development";

  return res.status(err.status || 500).json({
    error: err.message || "Erro interno do servidor.",
    ...(isDev && { stack: err.stack }),
  });
};

module.exports = errorHandler;
