const prisma = require("../services/prisma");
const { encrypt, decrypt } = require("../services/crypto.service");

const createNote = async (req, res) => {
  try {
    const { title, content } = req.body;
    const userId = req.userId;

    if (!title || !content) {
      return res
        .status(400)
        .json({ error: "Título e conteúdo são obrigatórios." });
    }

    if (title.length > 100) {
      return res
        .status(400)
        .json({ error: "Título deve ter no máximo 100 caracteres." });
    }

    const encryptedContent = encrypt(content);

    const note = await prisma.note.create({
      data: {
        title,
        content: encryptedContent,
        userId,
      },
    });

    return res.status(201).json({
      id: note.id,
      title: note.title,
      content,
      createdAt: note.createdAt,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erro interno do servidor." });
  }
};

const getNotes = async (req, res) => {
  try {
    const userId = req.userId;

    const notes = await prisma.note.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    const decryptedNotes = notes.map((note) => ({
      id: note.id,
      title: note.title,
      content: decrypt(note.content),
      createdAt: note.createdAt,
      updatedAt: note.updatedAt,
    }));

    return res.json(decryptedNotes);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erro interno do servidor." });
  }
};

const getNoteById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const note = await prisma.note.findUnique({
      where: { id },
    });

    if (!note || note.userId !== userId) {
      return res.status(404).json({ error: "Nota não encontrada." });
    }

    return res.json({
      id: note.id,
      title: note.title,
      content: decrypt(note.content),
      createdAt: note.createdAt,
      updatedAt: note.updatedAt,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erro interno do servidor." });
  }
};

const updateNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;
    const userId = req.userId;

    if (!title && !content) {
      return res
        .status(400)
        .json({ error: "Informe título ou conteúdo para atualizar." });
    }

    const note = await prisma.note.findUnique({ where: { id } });

    if (!note || note.userId !== userId) {
      return res.status(404).json({ error: "Nota não encontrada." });
    }

    const dataToUpdate = {};
    if (title) dataToUpdate.title = title;
    if (content) dataToUpdate.content = encrypt(content);

    const updated = await prisma.note.update({
      where: { id },
      data: dataToUpdate,
    });

    return res.json({
      id: updated.id,
      title: updated.title,
      content: content ? content : decrypt(updated.content),
      updatedAt: updated.updatedAt,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erro interno do servidor." });
  }
};

const deleteNote = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const note = await prisma.note.findUnique({ where: { id } });

    if (!note || note.userId !== userId) {
      return res.status(404).json({ error: "Nota não encontrada." });
    }

    await prisma.note.delete({ where: { id } });

    return res.json({ message: "Nota deletada com sucesso." });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erro interno do servidor." });
  }
};

module.exports = { createNote, getNotes, getNoteById, updateNote, deleteNote };
