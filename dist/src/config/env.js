import "dotenv/config";
import { z } from "zod";
const envSchema = z.object({
    NODE_ENV: z
        .enum(["development", "production", "test"])
        .default("development"),
    PORT: z.coerce.number().int().min(1).default(3333),
    DATABASE_URL: z.string().min(1).default(""),
    OPENAI_API_KEY: z.string().min(1).default(""),
    OPENAI_MODEL: z.string().min(1).default("gpt-4o-mini"),
});
const parseEnv = envSchema.safeParse(process.env);
if (!parseEnv.success) {
    console.error("Invalid environment variables:", parseEnv.error.format());
    process.exit(1);
}
export const env = parseEnv.data;
//# sourceMappingURL=env.js.map