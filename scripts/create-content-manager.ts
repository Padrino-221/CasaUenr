import "dotenv/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not defined");
  }

  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  const db = new PrismaClient({ adapter });

  const email = "content@casauenr.org";
  const password = "Content123!";
  const name = "Content Manager";

  const hashedPassword = await bcrypt.hash(password, 10);

  const existing = await db.user.findUnique({ where: { email } });

  if (existing) {
    console.log(`User ${email} already exists. Updating role to CONTENT_MANAGER...`);
    await db.user.update({
      where: { email },
      data: { role: "CONTENT_MANAGER" },
    });
    console.log("Done!");
  } else {
    await db.user.create({
      data: {
        email,
        name,
        password: hashedPassword,
        role: "CONTENT_MANAGER",
      },
    });
    console.log("Content Manager account created:");
    console.log(`  Email: ${email}`);
    console.log(`  Password: ${password}`);
  }

  await db.$disconnect();
  await pool.end();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
