import { Prisma, UserRole } from "@prisma/client";
import * as bcrypt from "bcrypt";
import config from "../../config";
import prisma from "../lib/prisma";

const superAdminData = {
  fullName: "Super Admin",
  email: config.super_admin_email as string,
  role: UserRole.ADMIN,
  password: config.super_admin_password || "123456",
  isVerified: true,
};

const seedSuperAdmin = async () => {
  try {
    // Skip seeding if the database is unreachable to avoid noisy errors on startup.
    try {
      await prisma.$connect();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unknown database error";
      console.warn("Skipping Super Admin seed: database unavailable.", message);
      return;
    }

    const isSuperAdminExists = await prisma.user.findFirst({
      where: {
        email: config.super_admin_email as string,
      },
    });

    if (!isSuperAdminExists) {
      superAdminData.password = await bcrypt.hash(
        config.super_admin_password as string,
        Number(config.bcrypt_salt_rounds) || 12,
      );
      await prisma.user.create({
        data: superAdminData,
      });
      console.log("Super Admin created successfully");
      return;
    }
    if (isSuperAdminExists) {
      // return;
      console.log("Super Admin already exists.");
      return;
    }
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2010"
    ) {
      const message = error.meta?.message || "Unknown database error";
      console.warn("Skipping Super Admin seed: database unavailable.", message);
      return;
    }

    console.error("Error seeding Super Admin:", error);
  }
};

export default seedSuperAdmin;
