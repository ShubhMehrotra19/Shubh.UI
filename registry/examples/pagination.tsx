"use client";

import { useState } from "react";
import { Pagination } from "@/registry/ui/pagination";

export default function PaginationExample() {
  const [page, setPage] = useState(4);
  return <Pagination page={page} count={12} onPageChange={setPage} />;
}
