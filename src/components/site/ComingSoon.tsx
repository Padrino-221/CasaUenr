import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";

export default function ComingSoon({ title }: { title: string }) {
  return (
    <main className="flex-1 flex items-center justify-center px-6 py-24">
      <div className="card-premium p-10 sm:p-14 max-w-lg w-full text-center">
        <span className="premium-badge-glass">CASA UENR</span>
        <h1 className="title-rich !text-3xl mt-1">{title}</h1>
        <p className="subtitle-rich !mx-auto mt-3">
          This page is coming soon as we roll out the full public site.
        </p>
        <Link
          href="/"
          className="btn-glass mt-8 inline-flex"
        >
          <ArrowLeft size={16} weight="bold" />
          <span>Back home</span>
        </Link>
      </div>
    </main>
  );
}
