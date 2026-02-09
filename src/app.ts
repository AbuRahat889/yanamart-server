import cors from "cors";
import express, { Application, NextFunction, Request, Response } from "express";
import httpStatus from "http-status";
import globalErrorHandler from "./app/middlewares/globalErrorHandler";
import router from "./app/routes";
import path from "path";
import morgan from "morgan";
import { successTemplate } from "./app/lib/successTemplete";
import { cancelTemplate } from "./app/lib/cancelTemplete";
import bodyParser from "body-parser";
import rateLimit from "express-rate-limit";
import { BullMQAdapter } from "@bull-board/api/bullMQAdapter";
import { ExpressAdapter } from "@bull-board/express";
import { createBullBoard } from "@bull-board/api";
import {
  bullNotificationQueue,
  communityPostFileQueue,
  conversationListQueue,
  messagePersistenceQueue,
  otpQueueEmail,
} from "./app/socket/redis";
import prisma from "./app/lib/prisma";
import handleWebHook from "./app/helpers/stripeWebHook";

const app: Application = express();
const corsOptions = {
  origin: [
    "https://sericiosmans-dashboard.vercel.app",
    "http://localhost:3000",
    "http://admin.serviciosremans.com",
    "https://kamodoc-frontend.vercel.app",
    "http://145.223.120.135:3000",
  ],
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
};

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  message: {
    success: false,
    message:
      "Too many requests from this IP, please try again after 15 minutes.",
  },
});

// Middleware setup
prisma
  .$connect()
  .then(() => {
    console.log("✅ Database connected successfully!");
  })
  .catch((error) => {
    console.error("Failed to connect to the database:", error);
  });
app.use(
  "/api/v1/stripe/payment-webhook",
  express.raw({ type: "application/json" }),
  handleWebHook,
);

app.use(cors(corsOptions));
app.use(limiter);
app.use(bodyParser.json({ limit: "100mb" }));
app.use(express.json({ limit: "100mb" }));
app.use(express.urlencoded({ limit: "100mb", extended: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  "/uploads",
  express.static(path.join(__dirname, "..", "public", "uploads")),
);

app.get("/", (req: Request, res: Response) => {
  res.send({
    Message: "Halal check server is running. . .",
  });
});

app.use("/success", (req: Request, res: Response) => {
  res.send(successTemplate());
});

app.use("/cancel", (req: Request, res: Response) => {
  res.send(cancelTemplate());
});

app.use(morgan("dev"));

app.use("/api/v1", router);

const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath("/admin/queues");
createBullBoard({
  queues: [
    new BullMQAdapter(otpQueueEmail),
    new BullMQAdapter(communityPostFileQueue),
    new BullMQAdapter(bullNotificationQueue),
    new BullMQAdapter(conversationListQueue),
    new BullMQAdapter(messagePersistenceQueue),
  ],
  serverAdapter,
});

// Mount the dashboard
app.use("/admin/queues", serverAdapter.getRouter());

app.use(globalErrorHandler);

app.use((req: Request, res: Response, next: NextFunction) => {
  res.status(httpStatus.NOT_FOUND).json({
    success: false,
    message: "API NOT FOUND!",
    error: {
      path: req.originalUrl,
      message: "Your requested path is not found!",
    },
  });
});

export default app;
