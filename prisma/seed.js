/* eslint-disable @typescript-eslint/no-require-imports */
require("dotenv").config();
const { PrismaClient } = require("@prisma/client");
const { Pool } = require("pg");
const { PrismaPg } = require("@prisma/adapter-pg");
const bcrypt = require("bcryptjs");

function slugify(input) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

async function main() {
  console.log("🌱 Starting CASA UENR seed...");

  const connectionString = process.env.DATABASE_URL;
  const isLocal = connectionString.includes("localhost") || connectionString.includes("127.0.0.1");
  const pool = new Pool({
    connectionString,
    ssl: isLocal ? false : { rejectUnauthorized: false },
  });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    const password = await bcrypt.hash("admin123", 10);

    // 1. Region
    const regions = [
      { name: "Bono Region", description: "Churches and campuses in Ghana's Bono Region." },
      { name: "Ashanti Region", description: "Churches and campuses in Ghana's Ashanti Region." },
    ];

    const regionRecords = [];
    for (const r of regions) {
      const record = await prisma.region.upsert({
        where: { slug: slugify(r.name) },
        update: { name: r.name, description: r.description },
        create: { name: r.name, slug: slugify(r.name), description: r.description },
      });
      regionRecords.push(record);
      console.log(`   Region: ${record.name}`);

      // Regional admin per region
      const regionalEmail = `regional-${record.slug.split("-")[0]}@casauenr.org`;
      await prisma.user.upsert({
        where: { email: regionalEmail },
        update: { password, role: "REGIONAL_ADMIN", name: `${record.name} Admin`, regionId: record.id },
        create: { email: regionalEmail, password, role: "REGIONAL_ADMIN", name: `${record.name} Admin`, regionId: record.id },
      });
    }

    // 3. Churches per region, each with a local admin
    const churchesByRegion = [
      {
        region: regionRecords[0],
        churches: [
          { name: "CASA UENR", city: "Sunyani", address: "University of Energy and Natural Resources, Sunyani", email: "local-casa@casauenr.org" },
          { name: "CASA Tech", city: "Sunyani", address: "Sunyani Technical University Campus", email: "local-tech@casauenr.org" },
        ],
      },
      {
        region: regionRecords[1],
        churches: [
          { name: "CASA KNUST", city: "Kumasi", address: "Kwame Nkrumah University of Science and Technology", email: "local-knust@casauenr.org" },
          { name: "CASA Prempeh", city: "Kumasi", address: "Prempeh College Campus", email: "local-prempeh@casauenr.org" },
        ],
      },
    ];

    const churchRecords = [];
    for (const { region, churches } of churchesByRegion) {
      for (const c of churches) {
        const church = await prisma.church.upsert({
          where: { slug: slugify(c.name) },
          update: { name: c.name, regionId: region.id, city: c.city, address: c.address, contactEmail: c.email },
          create: {
            name: c.name,
            slug: slugify(c.name),
            regionId: region.id,
            city: c.city,
            address: c.address,
            contactEmail: c.email,
            description: `${c.name} is a CASA UENR church serving students and the wider community in ${c.city}.`,
          },
        });

        const localEmail = c.email;
        await prisma.user.upsert({
          where: { email: localEmail },
          update: { password, role: "LOCAL_ADMIN", name: `${c.name} Admin`, churchId: church.id, regionId: region.id },
          create: { email: localEmail, password, role: "LOCAL_ADMIN", name: `${c.name} Admin`, churchId: church.id, regionId: region.id },
        });
        churchRecords.push(church);
        console.log(`   Church: ${church.name} (${region.name})`);
      }
    }

    // 4. Sample content
    const regionalAdmin = await prisma.user.findFirst({ where: { role: "REGIONAL_ADMIN" } });
    const authorId = regionalAdmin.id;

    const articles = [
      {
        title: "Welcome to CASA UENR",
        slug: "welcome-to-casa-uenr",
        excerpt: "An introduction to the university church denomination at UENR.",
        content: "CASA UENR is a community of believers...",
        category: "News",
        status: "PUBLISHED",
      },
      {
        title: "Annual Regional Conference Announced",
        slug: "annual-regional-conference-announced",
        excerpt: "Save the date for this year's regional conference.",
        content: "Details coming soon...",
        category: "Events",
        status: "PUBLISHED",
      },
      {
        title: "Draft: Upcoming Outreach Programme",
        slug: "draft-upcoming-outreach-programme",
        excerpt: "Internal draft for the outreach programme planning.",
        content: "Planning notes...",
        category: "Outreach",
        status: "DRAFT",
      },
    ];

    for (const a of articles) {
      await prisma.article.upsert({
        where: { slug: a.slug },
        update: { title: a.title, excerpt: a.excerpt, content: a.content, category: a.category, status: a.status, authorId },
        create: {
          title: a.title,
          slug: a.slug,
          excerpt: a.excerpt,
          content: a.content,
          category: a.category,
          status: a.status,
          authorId,
          publishedAt: a.status === "PUBLISHED" ? new Date() : null,
        },
      });
    }

    // Announcements
    await prisma.announcement.createMany({
      data: [
        {
          title: "National Thanksgiving Service",
          body: "All churches are invited to the national thanksgiving service this Sunday.",
          scope: "NATIONAL",
        },
        {
          title: "Regional Prayer Retreat",
          body: "Regional prayer retreat scheduled for next month.",
          scope: "REGIONAL",
          regionId: regionRecords[0].id,
        },
      ],
      skipDuplicates: true,
    });

    // 5. Events (from the site wireframe)
    const eventCount = await prisma.event.count();
    if (eventCount === 0) {
      const events = [
        {
          title: "Semester Welcome Service & Orientation",
          description: "Kick off the semester with an orientation service for new and returning students.",
          date: new Date(new Date().getFullYear(), 0, 15),
          time: "8:00 AM",
          venue: "Campus Auditorium",
          category: "Service",
          status: "PUBLISHED",
        },
        {
          title: "Joint Campus All-Night",
          description: "A night of prayer and worship with believers across the campus.",
          date: new Date(new Date().getFullYear(), 2, 20),
          time: "10:00 PM",
          venue: "Main Chapel",
          category: "All-Night",
          status: "PUBLISHED",
        },
        {
          title: "Annual Praise & Worship Night",
          description: "End the semester with an evening of praise, worship, and thanksgiving.",
          date: new Date(new Date().getFullYear(), 5, 15),
          time: "6:00 PM",
          venue: "Open Air Arena",
          category: "Worship",
          status: "PUBLISHED",
        },
      ];
      for (const e of events) {
        await prisma.event.create({ data: e });
      }
      console.log(`   Events: ${events.length} created`);
    } else {
      console.log(`   Events: ${eventCount} already exist`);
    }

    // 6. Executive leadership (from the site wireframe)
    const leaderCount = await prisma.leadershipMember.count();
    if (leaderCount === 0) {
      const leaders = [
        { name: "President", portfolio: "President", program: "Renewable Energy Engineering" },
        { name: "Vice President", portfolio: "Vice President", program: "Computer Science" },
        { name: "General Secretary", portfolio: "General Secretary", program: "Business Administration" },
        { name: "Prayer Secretary", portfolio: "Prayer Secretary", program: "Natural Resources Management" },
      ];
      for (const l of leaders) {
        await prisma.leadershipMember.create({ data: { ...l, order: leaders.indexOf(l) } });
      }
      console.log(`   Leadership: ${leaders.length} members created`);
    } else {
      console.log(`   Leadership: ${leaderCount} already exist`);
    }

    // 7. Rich demo data for the admin dashboards (members, finances, cycles, sessions, audit logs)
    const firstNames = ["Kwame","Ama","Kofi","Akosua","Yaw","Efua","Kwabena","Abena","Kojo","Adwoa","Kwesi","Esi","Nana","Akwasi","Afia","Kwaku","Akua","Yaa","Kweku","Araba","Fiifi","Maame","Appiah","Owusu","Mensah","Boateng","Osei","Asante","Darko","Agyemang"];
    const departments = ["Computer Science","Business Administration","Renewable Energy Engineering","Natural Resources Management","Electrical Engineering","Mechanical Engineering","Mathematics","Economics","Law","Medicine"];
    const incomeCategories = ["Offering","Tithe","Seed","Special","Missions","Welfare"];
    const leaderPortfolios = ["President","Vice President","General Secretary","Prayer Secretary","Treasurer","Welfare Officer","Evangelism Lead","Missions Lead"];

    // Deterministic PRNG so re-seeding gives stable, realistic numbers
    function mulberry32(a) {
      return function () {
        let t = (a += 0x6d2b79f5);
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    const now = new Date();

    for (const church of churchRecords) {
      const seed = church.id.split("").reduce((s, ch) => s + ch.charCodeAt(0), 0);
      const rng = mulberry32(seed);

      // Members
      if ((await prisma.member.count({ where: { churchId: church.id } })) === 0) {
        const members = [];
        const numMembers = 24 + Math.floor(rng() * 16); // 24 - 39
        for (let i = 0; i < numMembers; i++) {
          const firstName = firstNames[Math.floor(rng() * firstNames.length)];
          const surName = firstNames[Math.floor(rng() * firstNames.length)];
          const isLeader = i < 8;
          members.push({
            name: `${firstName} ${surName}`,
            email: `member${i + 1}@${church.slug}.casauenr.org`,
            phone: `+233${String(20 + Math.floor(rng() * 7))}${String(1000000 + Math.floor(rng() * 8999999))}`,
            studentId: `${church.slug.toUpperCase().slice(0, 4)}${String(10000 + Math.floor(rng() * 89999))}`,
            department: departments[Math.floor(rng() * departments.length)],
            levelYear: `${String(Math.floor(rng() * 4) + 1)}00`,
            status: rng() < 0.08 ? "INACTIVE" : "ACTIVE",
            isLeader,
            position: isLeader ? leaderPortfolios[i % leaderPortfolios.length] : null,
            address: `${Math.floor(rng() * 200) + 1} ${["Hostel A","Hostel B","Staff Village","North Campus"][Math.floor(rng() * 3)]}, ${church.city}`,
            nextOfKinName: `${firstNames[Math.floor(rng() * firstNames.length)]} ${surName}`,
            nextOfKinPhone: `+233${String(20 + Math.floor(rng() * 7))}${String(1000000 + Math.floor(rng() * 8999999))}`,
            churchId: church.id,
          });
        }
        await prisma.member.createMany({ data: members });
        console.log(`   Members: ${members.length} for ${church.name}`);
      }

      // Academic years + semesters (drives the "Current Cycle" card)
      if ((await prisma.academicYear.count({ where: { churchId: church.id } })) === 0) {
        const currentYear = await prisma.academicYear.create({
          data: { name: "2025/2026", startDate: new Date(2025, 8, 1), endDate: new Date(2026, 5, 30), isCurrent: true, churchId: church.id },
        });
        await prisma.academicYear.create({
          data: { name: "2024/2025", startDate: new Date(2024, 8, 1), endDate: new Date(2025, 5, 30), isCurrent: false, churchId: church.id },
        });
        await prisma.semester.createMany({
          data: [
            { name: "First Semester", startDate: new Date(2025, 8, 1), endDate: new Date(2025, 11, 31), status: "ACTIVE", academicYearId: currentYear.id, churchId: church.id },
            { name: "Second Semester", startDate: new Date(2026, 0, 12), endDate: new Date(2026, 4, 30), status: "PENDING", academicYearId: currentYear.id, churchId: church.id },
          ],
        });
        console.log(`   Academic years + semesters for ${church.name}`);
      }

      // Transactions spread over the last 24 months (drives finance totals + charts + recent collections)
      if ((await prisma.transaction.count({ where: { churchId: church.id } })) === 0) {
        const members = await prisma.member.findMany({ where: { churchId: church.id }, select: { id: true, name: true } });
        const txns = [];
        for (let m = 0; m < 24; m++) {
          const d = new Date(now.getFullYear(), now.getMonth() - m, 1);
          const numIncome = 3 + Math.floor(rng() * 4); // 3 - 6 per month
          for (let i = 0; i < numIncome; i++) {
            const day = Math.min(1 + Math.floor(rng() * 27), 28);
            const member = rng() < 0.6 ? members[Math.floor(rng() * members.length)] : null;
            const amt = rng() < 0.4 ? 50 + Math.floor(rng() * 200) : 200 + Math.floor(rng() * 500);
            txns.push({
              amount: amt,
              type: "INCOME",
              category: incomeCategories[Math.floor(rng() * incomeCategories.length)],
              description: member ? `${member.name} contribution` : "Institutional offering",
              date: new Date(d.getFullYear(), d.getMonth(), day, 9 + Math.floor(rng() * 10), Math.floor(rng() * 60)),
              churchId: church.id,
              memberId: member ? member.id : null,
            });
          }
          txns.push({
            amount: 40 + Math.floor(rng() * 200),
            type: "EXPENSE",
            category: ["Logistics","Refreshments","Outreach"][Math.floor(rng() * 3)],
            description: "Church expense",
            date: new Date(d.getFullYear(), d.getMonth(), 1 + Math.floor(rng() * 27), 9 + Math.floor(rng() * 8), Math.floor(rng() * 60)),
            churchId: church.id,
            memberId: null,
          });
        }
        await prisma.transaction.createMany({ data: txns });
        console.log(`   Transactions: ${txns.length} for ${church.name}`);
      }

      // Sessional events with attendance numbers (for attendance + calendar pages)
      if ((await prisma.event.count({ where: { churchId: church.id } })) === 0) {
        const events = [];
        const sessionTitles = ["Morning Glory Service","Midweek Word & Prayer","All-Night Vigil","Campus Crusade","Discipleship Class"];
        for (let w = 0; w < 6; w++) {
          const d = new Date(now.getFullYear(), now.getMonth() - w, 1 + Math.floor(rng() * 20));
          events.push({
            title: sessionTitles[Math.floor(rng() * sessionTitles.length)],
            description: "A weekly worship and teaching session.",
            date: d,
            time: rng() < 0.5 ? "8:00 AM" : "6:30 PM",
            venue: ["Main Auditorium","Open Air Arena","Chapel","Lecture Hall 1"][Math.floor(rng() * 4)],
            category: ["Service","Worship","All-Night","Outreach"][Math.floor(rng() * 4)],
            status: "PUBLISHED",
            totalAttendance: 30 + Math.floor(rng() * 90),
            totalMales: 20 + Math.floor(rng() * 40),
            totalFemales: 15 + Math.floor(rng() * 40),
            speaker: `Rev. ${firstNames[Math.floor(rng() * firstNames.length)]} ${firstNames[Math.floor(rng() * firstNames.length)]}`,
            topic: ["Faith in Action","The Power of Prayer","Walking in Purpose","Growing in Grace"][Math.floor(rng() * 4)],
            churchId: church.id,
            regionId: church.regionId,
          });
        }
        await prisma.event.createMany({ data: events });
        console.log(`   Sessions: ${events.length} for ${church.name}`);
      }
    }

        // Audit logs (populates the regional Audit Logs viewer)
    if ((await prisma.auditLog.count()) === 0) {
      const admins = await prisma.user.findMany({ where: { OR: [{ role: "REGIONAL_ADMIN" }, { role: "LOCAL_ADMIN" }] } });
      const actions = ["LOGIN","PASSWORD_CHANGE","ARTICLE_CREATE","EVENT_CREATE","TRANSACTION_CREATE","MEMBER_CREATE","SITE_SECTION_SAVE"];
      const logs = [];
      for (let i = 0; i < 40; i++) {
        const admin = admins[Math.floor(Math.random() * admins.length)];
        const action = actions[Math.floor(Math.random() * actions.length)];
        const d = new Date(now.getTime() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000));
        const entity = action.startsWith("TRANSACTION") ? "TRANSACTION"
          : action.startsWith("MEMBER") ? "MEMBER"
          : action.startsWith("EVENT") ? "EVENT"
          : action.startsWith("ARTICLE") ? "ARTICLE"
          : "USER";
        logs.push({ userId: admin.id, action, entity, metadata: JSON.stringify({ email: admin.email, role: admin.role }), createdAt: d });
      }
      await prisma.auditLog.createMany({ data: logs });
      console.log(`   Audit logs: ${logs.length}`);
    }

    // Inbox messages (populates the admin Inbox)
    if ((await prisma.contactMessage.count()) === 0) {
      const messages = ["I am new on campus and would love to join.", "Please pray for my upcoming exams.", "How do I join the worship team?", "I need counsel regarding my course selection.", "Thanks for the wonderful orientation service!"];
      const types = ["I'm New","Need Prayer","Inquiry","Counseling","Inquiry"];
      await prisma.contactMessage.createMany({
        data: Array.from({ length: 10 }, (_, i) => ({
          name: `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${firstNames[Math.floor(Math.random() * firstNames.length)]}`,
          phone: `+233${String(20 + Math.floor(Math.random() * 7))}${String(1000000 + Math.floor(Math.random() * 8999999))}`,
          academicLevel: `${String(Math.floor(Math.random() * 4) + 1)}00`,
          requestType: types[i % types.length],
          message: messages[i % messages.length],
          status: i % 3 === 0 ? "NEW" : "READ",
          createdAt: new Date(now.getTime() - Math.floor(Math.random() * 20 * 24 * 60 * 60 * 1000)),
        })),
      });
      console.log(`   Inbox messages: 10`);
    }

    console.log("✅ Seed complete.");
    console.log("   Regional (Bono)    regional-bono@casauenr.org      / admin123");
    console.log("   Regional (Ashanti) regional-ashanti@casauenr.org   / admin123");
    console.log("   Local (CASA UENR)  local-casa@casauenr.org         / admin123");
    console.log("   Local (CASA Tech)  local-tech@casauenr.org         / admin123");
    console.log("   Local (CASA KNUST) local-knust@casauenr.org        / admin123");
    console.log("   Local (Prempeh)    local-prempeh@casauenr.org      / admin123");
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
