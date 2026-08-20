# University Church Denomination — Website & Management System

Design plan, based on the existing **University Church Management System (U-CHMS)** reference project
(`University-Church-Management-System-master`). We reuse its design language and its
national → regional → local admin flow, scoped to this project's needs: **churches & campuses,
content & news, and admin & roles**.

---

## 1. Goals

Two surfaces in one Next.js app:

1. **Public website** — the denomination's face to the world:
   - Home / landing
   - About the denomination
   - Find a church (directory by region, with campus details)
   - News & articles (with cover images from Cloudinary)
   - Media gallery (Cloudinary)
   - Contact

2. **Management system** — protected admin area with role-based access:
   - **National admin** — everything: regions, churches, all admins, all content.
   - **Regional admin** — only their region: churches, content, local admins under them.
   - **Local admin** — only their church: church profile, church content, local announcements.

Out of scope for now (present in U-CHMS but not requested): students/members, attendance,
finance/transactions, sermons/media archives, semesters/academic years.

### Public site pages (confirmed copy + wireframe from stakeholder)
- **Home**: hero ("A Home Away From Home. A Generation Transformed."), quick access bar
  (venue, service times, WhatsApp), "Who We Are" pitch, Core Impact Pillars cards.
- **About**: hero, Mission & Vision, Statement of Faith, Executive Leadership grid (admin-managed).
- **Ministries & Wings**: 5 static wing profiles with CTAs to Contact.
- **Events & Calendar**: admin-managed events, public page lists upcoming published events.
- **Give & Support**: static page.
- **Contact / New Here**: form (Full Name, Phone/WhatsApp, Academic Level & Program, Request
  Type, Message) stored in a DB inbox with an admin Inbox page; direct contacts listed.
- **Gallery**: Cloudinary-powered media grid (replaces the sermons/media archive for now).

### Added models (from the above)
- `Event` — admin-managed, scoped like other content (`regionId`/`churchId`).
- `LeadershipMember` — executives grid (name, portfolio, program, photo).
- `ContactMessage` — submissions from the public contact form, triaged in the admin Inbox.

---

## 2. Tech stack (mirrors U-CHMS)

| Concern      | Choice |
|--------------|--------|
| Framework    | Next.js (App Router) + React + TypeScript |
| Database     | PostgreSQL via Prisma ORM |
| Auth         | NextAuth v5 (credentials, JWT sessions, 4h rotation) |
| Images       | Cloudinary (`next-cloudinary` for CldImage/upload widget + `cloudinary` SDK server-side) |
| Styling      | Tailwind CSS v4 + the U-CHMS design tokens |
| Icons        | `@phosphor-icons/react` |
| Charts       | `recharts` (dashboards) |
| Password     | `bcryptjs` |
| Logging/audit| AuditLog table, same pattern as U-CHMS |

---

## 3. Design system (copied from U-CHMS)

"Premium Cobalt" palette and glassmorphic card language — kept identical:

- **Primary**: `#1E67FC`, hover `#0F53D6`, light `#EBF2FF`
- **Background**: `#F4F7FC` (soft blue-gray) with subtle radial dot grid
- **Surfaces**: white glass cards (`rgba(255,255,255,0.72)` + `backdrop-filter: blur(16px)`)
- **Text**: `#0F172A` (main) / `#475569` (secondary) / `#94A3B8` (muted)
- **Borders**: `#F1F5F9` (subtle) / `#E2E8F0` (standard)
- **Accents**: violet `#8B5CF6`, teal `#0EA5E9`, orange `#FF5A1F`, pink `#EC4899`
- **Font**: Plus Jakarta Sans (`--font-plus-jakarta`)
- **Radii**: 6/10/14/18/24/30px scale; **shadows**: layered slate-tinted lux shadows

Shared tokens live in `globals.css` `:root` and are mapped into Tailwind v4 theme —
same approach as U-CHMS `tailwind.config.js`.

---

## 4. Data model (Prisma)

```prisma
enum Role {
  NATIONAL_ADMIN
  REGIONAL_ADMIN
  LOCAL_ADMIN
}

enum ContentStatus {
  DRAFT
  PUBLISHED
}

enum AnnouncementScope {
  NATIONAL
  REGIONAL
  LOCAL
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  password  String
  name      String?
  role      Role
  regionId  String?
  churchId  String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  region    Region?  @relation(fields: [regionId], references: [id], onDelete: SetNull)
  church    Church?  @relation(fields: [churchId], references: [id], onDelete: SetNull)
  articles  Article[]
  auditLogs AuditLog[]
}

model Region {
  id          String   @id @default(cuid())
  name        String   @unique
  slug        String   @unique
  description String?
  createdAt   DateTime @default(now())
  churches    Church[]
  admins      User[]
  articles    Article[]
  announcements Announcement[]
}

model Church {
  id          String   @id @default(cuid())
  name        String
  slug        String   @unique
  regionId    String
  city        String?
  address     String?
  description String?
  coverImage  String?   // Cloudinary public id
  contactPhone String?
  contactEmail String?
  foundedAt   DateTime?
  createdAt   DateTime @default(now())
  region      Region   @relation(fields: [regionId], references: [id], onDelete: Cascade)
  admins      User[]
  articles    Article[]
  announcements Announcement[]
  @@unique([name, regionId])
}

model Article {
  id          String        @id @default(cuid())
  title       String
  slug        String        @unique
  excerpt     String?
  content     String
  coverImage  String?       // Cloudinary public id
  category    String?
  status      ContentStatus @default(DRAFT)
  publishedAt DateTime?
  authorId    String
  regionId    String?
  churchId    String?
  createdAt   DateTime      @default(now())
  updatedAt   DateTime      @updatedAt
  author      User          @relation(fields: [authorId], references: [id], onDelete: Cascade)
  region      Region?       @relation(fields: [regionId], references: [id], onDelete: SetNull)
  church      Church?       @relation(fields: [churchId], references: [id], onDelete: SetNull)
}

model Announcement {
  id          String             @id @default(cuid())
  title       String
  body        String
  scope       AnnouncementScope  @default(LOCAL)
  regionId    String?
  churchId    String?
  expiresAt   DateTime?
  createdAt   DateTime           @default(now())
  region      Region?            @relation(fields: [regionId], references: [id], onDelete: SetNull)
  church      Church?            @relation(fields: [churchId], references: [id], onDelete: SetNull)
}

model MediaItem {
  id          String   @id @default(cuid())
  title       String
  publicId    String   @unique   // Cloudinary public id
  url         String
  type        String   @default("IMAGE") // IMAGE | VIDEO
  uploadedById String?
  regionId    String?
  churchId    String?
  createdAt   DateTime @default(now())
}

model AuditLog {
  id        String   @id @default(cuid())
  userId    String
  action    String
  entity    String
  entityId  String?
  metadata  String?
  createdAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id])
}
```

**Scoping rule (the heart of the admin flow):** every content row carries an optional
`regionId`/`churchId`. Queries filter by the session's `role + regionId + churchId`, exactly
like U-CHMS filters by `chapter: { regionId }`.

---

## 5. Routes

### Public (no auth)
| Route | Purpose |
|---|---|
| `/` | Home / landing |
| `/about` | Denomination story |
| `/churches` | Find a church (filter by region) |
| `/churches/[slug]` | Church profile page |
| `/news` | Published articles list |
| `/news/[slug]` | Article page |
| `/gallery` | Media gallery |
| `/contact` | Contact form / info |

### Admin (protected, under `/admin`)
| Route | Roles | Purpose |
|---|---|---|
| `/login` | public | Sign in |
| `/admin` | NATIONAL | National dashboard |
| `/admin/regional` | REGIONAL | Regional dashboard |
| `/admin/local` | LOCAL | Local dashboard |
| `/admin/regions` | NATIONAL | Manage regions |
| `/admin/churches` | NATIONAL, REGIONAL | Manage churches (regional admins scoped to own region) |
| `/admin/churches/[id]` | NATIONAL, REGIONAL | Church detail/edit (incl. campus info) |
| `/admin/admins` | NATIONAL, REGIONAL | Manage admin accounts (regional sees own region's local admins) |
| `/admin/content` | all | Articles list + editor (scoped) |
| `/admin/announcements` | all | Announcements (scoped) |
| `/admin/gallery` | all | Media uploads via Cloudinary |
| `/admin/profile` | all | Own profile / password |
| `/admin/logs` | NATIONAL | Audit log viewer |

### Auth flow (adopted from U-CHMS)
- Edge middleware protects `/admin/*` + API handlers; redirects to `/login` when unauthenticated.
- After login, redirect by role: `NATIONAL_ADMIN → /admin`, `REGIONAL_ADMIN → /admin/regional`,
  `LOCAL_ADMIN → /admin/local`.
- Each dashboard re-checks role server-side and bounces wrong-role users (same pattern as
  `regional/page.tsx` which redirects `NATIONAL_ADMIN → /` and `LOCAL_ADMIN → /local`).
- Session JWT carries `id`, `role`, `regionId`, `churchId` (same callbacks as U-CHMS).

---

## 6. Cloudinary integration

- **Env vars**: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
- **Upload**: signed upload via a server action that generates a signature
  (`cloudinary.utils.api_sign_request`) — keeps uploads authenticated and folders organized.
- **Folders**: `ucdn/churches`, `ucdn/news`, `ucdn/gallery`.
- **Delivery**: `next-cloudinary` `CldImage` for responsive, auto-format, optimized images
  on both the public site and admin.
- **Delete**: server action calls `cloudinary.api.delete_resources` when a church/article/media item is removed.

---

## 7. Seed data

`prisma/seed.js` creates (mirroring U-CHMS `seed-auth.js`):
- 1 national admin
- 2 regions, each with 1 regional admin
- 3–4 churches per region, each with 1 local admin
- A few sample articles (published + draft) and announcements
- Default password `admin123` for review, same convention as U-CHMS

---

## 8. Implementation phases

1. **Scaffold** — Next.js app, Tailwind v4 + design tokens, Prisma schema, NextAuth (credentials),
   middleware role guards, seed script. Verify `npm run dev` boots and login works.
2. **Admin core** — dashboards (national/regional/local), regions CRUD, churches CRUD,
   admins management, audit logging.
3. **Content** — articles (rich editor + Cloudinary cover), announcements, gallery with
   Cloudinary upload/delete.
4. **Public site** — home, about, churches directory, news, gallery, contact — all pulling
   published content from the same database.
5. **Polish** — empty states, responsive pass, error boundaries, README with env setup.

---

## 9. Decisions (confirmed)

- **Branding**: **CASA UENR** (University of Energy and Natural Resources). Used as the
  denomination name across the public site and admin shell.
- **Route shape**: public website at `/`, admin under `/admin` (dashboards at `/admin`,
  `/admin/regional`, `/admin/local`).

## 10. Open questions (later)

- **Currency/locale** for any financial display (U-CHMS used GH₵) — not needed until finance
  features are requested.
- Public site copy/imagery: denomination logo, mission statement, real church data.
