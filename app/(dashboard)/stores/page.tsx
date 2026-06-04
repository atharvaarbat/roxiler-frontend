"use client";

import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { RouteGuard } from "@/components/route-guard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SortHeader } from "@/components/sort-header";
import { StarRating } from "@/components/star-rating";
import { storeApi, ratingApi, type Store, type StoreListQuery } from "@/lib/api";
import { Search } from "lucide-react";

export default function StoresPage() {
  const [stores, setStores] = useState<Store[]>([]);
  const [query, setQuery] = useState<StoreListQuery>({ sortBy: "name", order: "asc" });
  const [search, setSearch] = useState({ name: "", address: "" });
  const [ratingTarget, setRatingTarget] = useState<Store | null>(null);
  const [pendingRating, setPendingRating] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(() => {
    storeApi
      .list(query)
      .then((r) => setStores(r.stores))
      .catch((e) => toast.error(e.message));
  }, [query]);

  useEffect(() => { load(); }, [load]);

  function handleSort(field: string) {
    setQuery((q) => ({
      ...q,
      sortBy: field,
      order: q.sortBy === field && q.order === "asc" ? "desc" : "asc",
    }));
  }

  function applySearch() {
    setQuery((q) => ({
      ...q,
      name: search.name || undefined,
      address: search.address || undefined,
    }));
  }

  function openRating(store: Store) {
    setRatingTarget(store);
    setPendingRating(store.userRating ?? 0);
  }

  async function submitRating() {
    if (!ratingTarget || pendingRating === 0) return;
    setSubmitting(true);
    try {
      await ratingApi.submit(ratingTarget.id, pendingRating);
      toast.success(
        ratingTarget.userRating ? "Rating updated" : "Rating submitted"
      );
      setRatingTarget(null);
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to submit rating");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <RouteGuard allow={["user"]}>
      <div className="flex flex-col gap-6">
        <h1 className="font-heading text-lg font-medium">Stores</h1>

        <div className="flex flex-wrap gap-2">
          <Input
            placeholder="Search by name"
            value={search.name}
            onChange={(e) => setSearch((s) => ({ ...s, name: e.target.value }))}
            className="w-48"
          />
          <Input
            placeholder="Search by address"
            value={search.address}
            onChange={(e) => setSearch((s) => ({ ...s, address: e.target.value }))}
            className="w-48"
          />
          <Button size="sm" variant="outline" onClick={applySearch}>
            <Search className="size-3.5" /> Search
          </Button>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <SortHeader label="Name" field="name" sortBy={query.sortBy ?? "name"} order={query.order ?? "asc"} onSort={handleSort} />
              </TableHead>
              <TableHead>
                <SortHeader label="Address" field="address" sortBy={query.sortBy ?? "name"} order={query.order ?? "asc"} onSort={handleSort} />
              </TableHead>
              <TableHead>
                <SortHeader label="Overall Rating" field="rating" sortBy={query.sortBy ?? "name"} order={query.order ?? "asc"} onSort={handleSort} />
              </TableHead>
              <TableHead>Your Rating</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {stores.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  No stores found
                </TableCell>
              </TableRow>
            )}
            {stores.map((s) => (
              <TableRow key={s.id}>
                <TableCell className="font-medium">{s.name}</TableCell>
                <TableCell className="max-w-[200px] truncate">{s.address}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <StarRating value={s.overallRating} readonly />
                    <span className="text-xs text-muted-foreground">
                      {s.overallRating > 0 ? `${s.overallRating.toFixed(1)} (${s.ratingCount})` : "—"}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  {s.userRating ? (
                    <StarRating value={s.userRating} readonly />
                  ) : (
                    <span className="text-xs text-muted-foreground">Not rated</span>
                  )}
                </TableCell>
                <TableCell>
                  <Button size="xs" variant="outline" onClick={() => openRating(s)}>
                    {s.userRating ? "Modify" : "Rate"}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!ratingTarget} onOpenChange={(o) => !o && setRatingTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {ratingTarget?.userRating ? "Modify rating" : "Rate store"}
            </DialogTitle>
          </DialogHeader>
          {ratingTarget && (
            <div className="flex flex-col gap-4">
              <p className="text-sm font-medium">{ratingTarget.name}</p>
              <div className="flex flex-col gap-2">
                <p className="text-xs text-muted-foreground">Select a rating (1–5)</p>
                <StarRating
                  value={pendingRating || null}
                  onChange={setPendingRating}
                />
                {pendingRating > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {pendingRating} star{pendingRating > 1 ? "s" : ""}
                  </p>
                )}
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setRatingTarget(null)}>
                  Cancel
                </Button>
                <Button
                  size="sm"
                  disabled={pendingRating === 0 || submitting}
                  onClick={submitRating}
                >
                  {submitting ? "Submitting…" : ratingTarget.userRating ? "Update" : "Submit"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </RouteGuard>
  );
}
