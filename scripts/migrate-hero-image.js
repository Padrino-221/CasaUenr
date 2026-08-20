require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const { PrismaClient } = require("@prisma/client");
const { Pool } = require("pg");
const { PrismaPg } = require("@prisma/adapter-pg");

async function main() {
  const connectionString = process.env.DATABASE_URL;
  const isLocal = connectionString.includes("localhost") || connectionString.includes("127.0.0.1");
  const pool = new Pool({ connectionString, ssl: isLocal ? false : { rejectUnauthorized: false } });
  const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

  try {
    const hero = await prisma.siteSetting.findUnique({ where: { key: "section_hero" } });
    if (!hero?.value) {
      console.log("No section_hero row. Nothing to migrate.");
      return;
    }
    let data = JSON.parse(hero.value);
    const slides = Array.isArray(data?.slides) ? data.slides : [];
    if (data?.image) {
      console.log("hero.image already set:", data.image);
    } else if (slides.length > 0 && slides[0]?.image) {
      data.image = slides[0].image;
      delete data.slides;
      await prisma.siteSetting.update({
        where: { key: "section_hero" },
        data: { value: JSON.stringify(data) },
      });
      console.log("Migrated hero.slides[0].image -> hero.image:", data.image);
    } else {
      console.log("No legacy slides image found.");
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });