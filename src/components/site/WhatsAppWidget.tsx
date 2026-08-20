import { WhatsappLogo } from "@phosphor-icons/react/dist/ssr";
import { getSiteSettings } from "@/lib/settings";

const WHATSAPP_GROUP_LINK = "https://chat.whatsapp.com/BVsLkyscREA9ryfXSMr2uP";

export default async function WhatsAppWidget() {
  const settings = await getSiteSettings();
  const number = settings.whatsappNumber.replace(/\D/g, "");
  if (!number) return null;

  const href = WHATSAPP_GROUP_LINK;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={settings.whatsappLabel}
      className="fixed bottom-5 right-5 z-50 group flex items-center gap-2.5"
    >
      <span className="hidden sm:block text-xs font-extrabold bg-white border border-[#E2E8F0] text-[#0F172A] px-4 py-2.5 rounded-full opacity-0 translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all pointer-events-none">
        {settings.whatsappLabel}
      </span>
      <span className="w-14 h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center border-2 border-[#1DA851] hover:scale-105 active:scale-95 transition-transform">
        <WhatsappLogo size={28} weight="fill" />
      </span>
    </a>
  );
}
