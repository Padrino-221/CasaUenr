import { EnvelopeSimple, EnvelopeOpen, TrashSimple, Phone, GraduationCap } from "@phosphor-icons/react/dist/ssr";
import { requireAuth } from "@/lib/auth-guards";
import { db } from "@/lib/prisma";
import DeleteButton from "@/components/admin/DeleteButton";
import ServerPagination from "@/components/ui/ServerPagination";
import ToggleReadButton from "@/components/admin/inbox/ToggleReadButton";
import { toggleRead, deleteMessage } from "./actions";

export const metadata = { title: "Inbox" };

const PER_PAGE = 10;

const REQUEST_TYPE_COLORS: Record<string, string> = {
  "I'm New": "bg-emerald-50 text-emerald-600 border-emerald-200/60",
  "Need Prayer": "bg-[#EBF2FF] text-[#1E67FC] border-[#1E67FC]/10",
  Counseling: "bg-violet-50 text-violet-600 border-violet-200/60",
  Inquiry: "bg-amber-50 text-amber-600 border-amber-200/60",
};

export default async function InboxPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  await requireAuth();

  const [messages, total, unread] = await Promise.all([
    db.contactMessage.findMany({
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      skip: (page - 1) * PER_PAGE,
      take: PER_PAGE,
    }),
    db.contactMessage.count(),
    db.contactMessage.count({ where: { status: "NEW" } }),
  ]);

  const totalPages = Math.ceil(total / PER_PAGE);

  return (
    <div className="space-y-8 stagger-fade-in">
      <header className="premium-header !mb-0 !pb-6">
        <div className="header-content-root">
          <div>
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#1E67FC] block mb-2">
              Contact Form
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight leading-none">
              Inbox
            </h1>
            <p className="text-sm uppercase font-black text-slate-500 tracking-widest mt-2.5">
              Submissions from the public &quot;Contact / New Here&quot; form
            </p>
          </div>
          <span className="premium-badge-glass !mb-0">
            {unread} unread
          </span>
        </div>
      </header>

      <div className="space-y-4">
        {messages.map((message) => {
          const isNew = message.status === "NEW";
          const color = REQUEST_TYPE_COLORS[message.requestType] ?? "bg-slate-50 text-slate-600 border-slate-200/60";
          return (
            <div
              key={message.id}
              className={`card-premium p-5 sm:p-6 gap-4 ${isNew ? "!border-[#1E67FC]/30" : "opacity-80"}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-[14px] flex items-center justify-center shrink-0 ${
                      isNew ? "bg-[#1E67FC] text-white" : "bg-[#F4F7FC] text-[#94A3B8]"
                    }`}
                  >
                    {isNew ? (
                      <EnvelopeSimple size={18} weight="fill" />
                    ) : (
                      <EnvelopeOpen size={18} weight="fill" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-[#0F172A]">{message.name}</h3>
                    <p className="text-xs font-semibold text-[#94A3B8]">
                      {new Date(message.createdAt).toLocaleString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-md border ${color}`}>
                    {message.requestType}
                  </span>
                  <div className="flex items-center gap-1">
                    <form action={toggleRead}>
                      <input type="hidden" name="messageId" value={message.id} />
                      <input type="hidden" name="status" value={message.status} />
                      <ToggleReadButton isRead={!isNew} />
                    </form>
                    <form action={deleteMessage}>
                      <input type="hidden" name="messageId" value={message.id} />
                      <DeleteButton confirmMessage="Delete this message?">
                        <TrashSimple size={16} weight="duotone" />
                      </DeleteButton>
                    </form>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-bold text-[#475569]">
                {message.phone && (
                  <span className="flex items-center gap-1.5">
                    <Phone size={13} weight="duotone" className="text-[#1E67FC]" />
                    {message.phone}
                  </span>
                )}
                {message.academicLevel && (
                  <span className="flex items-center gap-1.5">
                    <GraduationCap size={13} weight="duotone" className="text-[#1E67FC]" />
                    {message.academicLevel}
                  </span>
                )}
              </div>

              <p className="text-sm font-semibold text-[#0F172A] leading-relaxed bg-[#F4F7FC]/70 rounded-[var(--radius-md)] px-4 py-3 border border-[#F1F5F9]">
                {message.message}
              </p>
            </div>
          );
        })}

        {messages.length === 0 && (
          <div className="card-premium p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-[#EBF2FF] text-[#1E67FC] flex items-center justify-center mx-auto mb-3">
              <EnvelopeSimple size={22} weight="duotone" />
            </div>
            <p className="text-sm font-bold text-[#0F172A]">No messages yet</p>
            <p className="text-xs font-semibold text-[#94A3B8] mt-1">
              Submissions from the Contact page will appear here.
            </p>
          </div>
        )}
      </div>

      <ServerPagination
        currentPage={page}
        totalPages={totalPages}
        totalItems={total}
        perPage={PER_PAGE}
        itemLabel="messages"
      />
    </div>
  );
}
