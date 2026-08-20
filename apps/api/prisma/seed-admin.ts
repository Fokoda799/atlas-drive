import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Role } from "@prisma/client";
import * as bcrypt from "bcrypt";
import "dotenv/config";

const connectionString = process.env.DATABASE_URL;

const email = process.env.ADMIN_EMAIL;
const password = process.env.ADMIN_PASSWORD;

if (!email || !password) {
  throw new Error(
    "ADMIN_EMAIL and ADMIN_PASSWORD must be defined"
  );
}

if (!connectionString) {
  throw new Error("DATABASE_URL is not defined");
}

const adapter = new PrismaPg({
  connectionString,
});

const prisma = new PrismaClient({
  adapter,
});

async function main(email: string, password: string) {
  console.log("🌱 Creating admin user...");

  const hashedPassword = await bcrypt.hash(password, 12);

  const admin = await prisma.user.upsert({
    where: {
      email,
    },
    update: {
      role: Role.ADMIN,
      passwordHash: hashedPassword,
    },
    create: {
      name: "Admin User",
      email,
      passwordHash: hashedPassword,
      role: Role.ADMIN,
    },
  });

  console.log(`✅ Admin user created/updated: ${admin.email}`);
  console.log("🔐 Role:", admin.role);
  console.log("🌱 Admin seed completed!");
}

main(email, password)
  .catch((error) => {
    console.error("❌ Admin seed failed:");
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
  