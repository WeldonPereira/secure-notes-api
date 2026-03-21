const express = require("express");
const router = express.Router();
const authMiddleware = require("../middlewares/auth.middleware");
const validate = require("../middlewares/validate.middleware");
const {
  createNoteSchema,
  updateNoteSchema,
} = require("../validators/notes.validator");
const {
  createNote,
  getNotes,
  getNoteById,
  updateNote,
  deleteNote,
} = require("../controllers/notes.controller");

router.use(authMiddleware);

router.post("/", validate(createNoteSchema), createNote);
router.get("/", getNotes);
router.get("/:id", getNoteById);
router.put("/:id", validate(updateNoteSchema), updateNote);
router.delete("/:id", deleteNote);

module.exports = router;
