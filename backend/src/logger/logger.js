import winston from 'winston';
import path from 'path';
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
console.log(__dirname);

const logger = winston.createLogger({
    level: 'info',
    format: winston.format.combine(
        winston.format.timestamp({format: 'YYYY-MM-DD HH:mm:ss'}),
        winston.format.errors({stack: true}),
        winston.format.json()
    ),

    transports: [
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.colorize(),
                winston.format.printf(({level, message, timestamp, stack}) => {
                    return `${timestamp} [${level}]: ${message}`;
                })
            )
        }),

        new winston.transports.File({
            filename: path.join(__dirname, "logs", "error.log"),
            level: "error"
        }),

        new winston.transports.File({
            filename: path.join(__dirname, "logs", "combined.log"),
        })
    ]
})

export default logger;