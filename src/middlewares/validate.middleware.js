const { z } = require("zod");

const validate = (schema) => (req, res, next) => {
  try {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors = result.error.errors.map((err) => ({
        field: err.path.join(".") || err.path[0] || "unknown",
        message: err.message,
      }));

      return res.status(400).json({ errors });
    }

    req.body = result.data;
    next();
  } catch (err) {
    return res
      .status(400)
      .json({ errors: [{ field: "unknown", message: "Dados inválidos." }] });
  }
};

module.exports = validate;
