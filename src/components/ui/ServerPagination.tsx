"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Pagination } from "./Pagination";

interface ServerPaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  perPage: number;
  itemLabel: string;
}

export default function ServerPagination({
  currentPage,
  totalPages,
  totalItems,
  perPage,
  itemLabel,
}: ServerPaginationProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  if (totalPages <= 1) return null;

  const startItem = (currentPage - 1) * perPage + 1;
  const endItem = Math.min(currentPage * perPage, totalItems);

  function navigate(newPage: number) {
    const params = new URLSearchParams(searchParams.toString());
    if (newPage <= 1) {
      params.delete("page");
    } else {
      params.set("page", String(newPage));
    }
    router.push(`?${params.toString()}`);
  }

  return (
    <Pagination
      currentPage={currentPage}
      totalPages={totalPages}
      startItem={startItem}
      endItem={endItem}
      totalItems={totalItems}
      itemLabel={itemLabel}
      onPrevious={() => navigate(currentPage - 1)}
      onNext={() => navigate(currentPage + 1)}
    />
  );
}
