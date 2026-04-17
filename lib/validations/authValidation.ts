import { email, z } from "zod";

export const RegisterShema = z.object({
    name: z.string().min(2, "name must be at least 2 characters"),
    email: z.email("Invalid email address"),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .regex(/[A-Z]/, "Password must contail at least one uppercase letter")
        .regex(/[0-9]/, "Password must contain at least one number"),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],   // This attaches the error to the confirmPassword field
});

export const LoginSchema = z.object({
    email: z.email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
});

export const PasswordResetSchema = z.object({
    email: z.email("Invalid email address"),
});

export const NewPasswordSchema = z.object({
    password: z
        .string()
        .min(8, "Password must be at least 8 characters")
        .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
        .regex(/[0-9]/, "Password must contain at least one number"),
})

export type RegisterInput = z.infer<typeof RegisterShema>;
export type LoginInput = z.infer<typeof LoginSchema>;