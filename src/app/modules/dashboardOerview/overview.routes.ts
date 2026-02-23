import { UserRole } from "@prisma/client";
import express from "express";
import auth from "../../middlewares/auth";
import { OverviewControllers } from "./overview.controller";

const router = express.Router();

// Get all orders (ADMIN only)
router.get("/overview", auth(UserRole.ADMIN), OverviewControllers.getOverview);

// Get order by ID
router.get("/total-earning", OverviewControllers.getTotalEarning);

export const OverviewRouters = router;
