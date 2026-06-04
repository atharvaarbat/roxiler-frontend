"use client";

import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  label: string;
  field: string;
  sortBy: string;
  order: "asc" | "desc";
  onSort: (field: string) => void;
  className?: string;
}

export function SortHeader({ label, field, sortBy, order, onSort, className }: Props) {
  const active = sortBy === field;

  return (
    <button
      onClick={() => onSort(field)}
      className={cn(
        "flex items-center gap-1 text-xs font-medium hover:text-foreground",
        active ? "text-foreground" : "text-muted-foreground",
        className
      )}
    >
      {label}
      {active ? (
        order === "asc" ? (
          <ArrowUp className="size-3" />
        ) : (
          <ArrowDown className="size-3" />
        )
      ) : (
        <ArrowUpDown className="size-3" />
      )}
    </button>
  );
}
