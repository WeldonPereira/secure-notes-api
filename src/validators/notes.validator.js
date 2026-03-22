const { z } = require("zod");

const createNoteSchema = z.object({
  title: z
    .string({ required_error: "Título é obrigatório." })
    .min(1, { message: "Título não pode ser vazio." })
    .max(100, { message: "Título deve ter no máximo 100 caracteres." }),

  content: z
    .string({ required_error: "Conteúdo é obrigatório." })
    .min(1, { message: "Conteúdo não pode ser vazio." })
    .max(10000, { message: "Conteúdo deve ter no máximo 10.000 caracteres." }),
});

const updateNoteSchema = z
  .object({
    title: z
      .string()
      .min(1, { message: "Título não pode ser vazio." })
      .max(100, { message: "Título deve ter no máximo 100 caracteres." })
      .optional(),

    content: z
      .string()
      .min(1, { message: "Conteúdo não pode ser vazio." })
      .max(10000, { message: "Conteúdo deve ter no máximo 10.000 caracteres." })
      .optional(),
  })
  .refine((data) => data.title || data.content, {
    message: "Informe título ou conteúdo para atualizar.",
  });

module.exports = { createNoteSchema, updateNoteSchema };
