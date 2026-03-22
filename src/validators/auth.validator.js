const { z } = require("zod");

const registerSchema = z.object({
  email: z
    .string({ required_error: "Email é obrigatório." })
    .email({ message: "Email inválido." })
    .max(255, { message: "Email muito longo." }),

  password: z
    .string({ required_error: "Senha é obrigatória." })
    .min(8, { message: "Senha deve ter no mínimo 8 caracteres." })
    .max(128, { message: "Senha muito longa." })
    .regex(/[A-Z]/, {
      message: "Senha deve conter ao menos uma letra maiúscula.",
    })
    .regex(/[0-9]/, { message: "Senha deve conter ao menos um número." }),
});

const loginSchema = z.object({
  email: z
    .string({ required_error: "Email é obrigatório." })
    .email({ message: "Email inválido." }),

  password: z
    .string({ required_error: "Senha é obrigatória." })
    .min(1, { message: "Senha é obrigatória." }),
});

module.exports = { registerSchema, loginSchema };
