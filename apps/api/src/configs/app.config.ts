import { registerAs } from "@nestjs/config";

export default registerAs("app", () => ({
  port: parseInt(process.env.APPLICATION_API_PORT || "8000", 10),
}));
