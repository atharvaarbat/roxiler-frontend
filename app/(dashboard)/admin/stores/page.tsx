"use client";

import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { RouteGuard } from "@/components/route-guard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { adminApi, storeApi, type Store, type StoreListQuery } from "@/lib/api";
import { Plus, Search } from "lucide-react";

export default function AdminStores() {
  const [stores, setStores] = useState<Store[]>([]);
  const [query, setQuery] = useState<StoreListQuery>({ sortBy: "name", order: "asc" });
  const [search, setSearch] = useState({ name: "", email: "", address: "" });
  const [creating, setCreating] = useState(false);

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
      email: search.email || undefined,
      address: search.address || undefined,
    }));
  }

  return (
    <RouteGuard allow={["admin"]}>
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h1 className="font-heading text-lg font-medium">Stores</h1>
          <Button size="sm" onClick={() => setCreating(true)}>
            <Plus className="size-3.5" /> Add store
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          <Input
            placeholder="Name"
            value={search.name}
            onChange={(e) => setSearch((s) => ({ ...s, name: e.target.value }))}
            className="w-36"
          />
          <Input
            placeholder="Email"
            value={search.email}
            onChange={(e) => setSearch((s) => ({ ...s, email: e.target.value }))}
            className="w-44"
          />
          <Input
            placeholder="Address"
            value={search.address}
            onChange={(e) => setSearch((s) => ({ ...s, address: e.target.value }))}
            className="w-44"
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
                <SortHeader label="Email" field="email" sortBy={query.sortBy ?? "name"} order={query.order ?? "asc"} onSort={handleSort} />
              </TableHead>
              <TableHead>
                <SortHeader label="Address" field="address" sortBy={query.sortBy ?? "name"} order={query.order ?? "asc"} onSort={handleSort} />
              </TableHead>
              <TableHead>
                <SortHeader label="Rating" field="rating" sortBy={query.sortBy ?? "name"} order={query.order ?? "asc"} onSort={handleSort} />
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {stores.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground">
                  No stores found
                </TableCell>
              </TableRow>
            )}
            {stores.map((s) => (
              <TableRow key={s.id}>
                <TableCell>{s.name}</TableCell>
                <TableCell>{s.email}</TableCell>
                <TableCell className="max-w-[200px] truncate">{s.address}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <StarRating value={s.overallRating} readonly />
                    <span className="text-xs text-muted-foreground">
                      {s.overallRating > 0 ? s.overallRating.toFixed(1) : "—"}
                    </span>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <CreateStoreDialog
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={() => { setCreating(false); load(); }}
      />
    </RouteGuard>
  );
}

function CreateStoreDialog({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [form, setForm] = useState({ name: "", email: "", address: "", ownerId: "" });
  const [loading, setLoading] = useState(false);

  function set(field: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await adminApi.createStore({
        name: form.name,
        email: form.email,
        address: form.address,
        ownerId: form.ownerId ? Number(form.ownerId) : undefined,
      });
      toast.success("Store created");
      onCreated();
      setForm({ name: "", email: "", address: "", ownerId: "" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create store");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add store</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label>Store name <span className="text-muted-foreground">(20–60 chars)</span></Label>
            <Input value={form.name} onChange={set("name")} minLength={20} maxLength={60} required />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Email</Label>
            <Input type="email" value={form.email} onChange={set("email")} required />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Address</Label>
            <Input value={form.address} onChange={set("address")} maxLength={400} required />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Owner ID <span className="text-muted-foreground">(optional)</span></Label>
            <Input
              type="number"
              placeholder="User ID of the store owner"
              value={form.ownerId}
              onChange={set("ownerId")}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
            <Button type="submit" size="sm" disabled={loading}>
              {loading ? "Creating…" : "Create"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
