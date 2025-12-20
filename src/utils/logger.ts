import { config } from "@/config/index";
import winston from "winston";
export const logger = winston.createLogger({
  level: config.isDev ? "debug" : "info",
});



























