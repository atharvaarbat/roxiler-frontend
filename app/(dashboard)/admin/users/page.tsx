"use client";

import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { RouteGuard } from "@/components/route-guard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
import { adminApi, type User, type Role, type UserListQuery } from "@/lib/api";
import { Plus, Search } from "lucide-react";

const ROLE_LABELS: Record<Role, string> = {
  admin: "Admin",
  user: "User",
  owner: "Owner",
};

const ROLE_COLORS: Record<Role, string> = {
  admin: "destructive",
  user: "secondary",
  owner: "default",
};

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [query, setQuery] = useState<UserListQuery>({
    sortBy: "name",
    order: "asc",
  });
  const [search, setSearch] = useState({ name: "", email: "", address: "", role: "" });
  const [selected, setSelected] = useState<User | null>(null);
  const [creating, setCreating] = useState(false);

  const load = useCallback(() => {
    adminApi
      .listUsers(query)
      .then((r) => setUsers(r.users))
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
      role: (search.role as Role) || undefined,
    }));
  }

  async function viewUser(id: number) {
    try {
      const { user } = await adminApi.getUser(id);
      setSelected(user);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load user");
    }
  }

  return (
    <RouteGuard allow={["admin"]}>
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h1 className="font-heading text-lg font-medium">Users</h1>
          <Button size="sm" onClick={() => setCreating(true)}>
            <Plus className="size-3.5" /> Add user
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
          <select
            className="h-8 rounded-none border border-input bg-background px-2 text-xs"
            value={search.role}
            onChange={(e) => setSearch((s) => ({ ...s, role: e.target.value }))}
          >
            <option value="">All roles</option>
            <option value="admin">Admin</option>
            <option value="user">User</option>
            <option value="owner">Owner</option>
          </select>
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
                <SortHeader label="Role" field="role" sortBy={query.sortBy ?? "name"} order={query.order ?? "asc"} onSort={handleSort} />
              </TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  No users found
                </TableCell>
              </TableRow>
            )}
            {users.map((u) => (
              <TableRow key={u.id}>
                <TableCell>{u.name}</TableCell>
                <TableCell>{u.email}</TableCell>
                <TableCell className="max-w-[200px] truncate">{u.address}</TableCell>
                <TableCell>
                  <Badge variant={ROLE_COLORS[u.role] as "default" | "secondary" | "destructive"}>
                    {ROLE_LABELS[u.role]}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Button size="xs" variant="ghost" onClick={() => viewUser(u.id)}>
                    View
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>User details</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="flex flex-col gap-3 text-sm">
              <Row label="Name" value={selected.name} />
              <Row label="Email" value={selected.email} />
              <Row label="Address" value={selected.address} />
              <Row label="Role" value={<Badge variant={ROLE_COLORS[selected.role] as "default" | "secondary" | "destructive"}>{ROLE_LABELS[selected.role]}</Badge>} />
              {selected.role === "owner" && (
                <Row
                  label="Store Rating"
                  value={selected.rating != null ? `${selected.rating} / 5` : "No ratings yet"}
                />
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <CreateUserDialog
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={() => { setCreating(false); load(); }}
      />
    </RouteGuard>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex gap-2">
      <span className="w-24 shrink-0 text-muted-foreground">{label}</span>
      <span>{value}</span>
    </div>
  );
}

function CreateUserDialog({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    address: "",
    password: "",
    role: "user" as Role,
  });
  const [loading, setLoading] = useState(false);

  function set(field: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await adminApi.createUser(form);
      toast.success("User created");
      onCreated();
      setForm({ name: "", email: "", address: "", password: "", role: "user" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create user");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add user</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Field label="Full name" hint="20–60 characters">
            <Input value={form.name} onChange={set("name")} minLength={20} maxLength={60} required />
          </Field>
          <Field label="Email">
            <Input type="email" value={form.email} onChange={set("email")} required />
          </Field>
          <Field label="Address">
            <Input value={form.address} onChange={set("address")} maxLength={400} required />
          </Field>
          <Field label="Password" hint="8–16 chars, uppercase + special">
            <Input type="password" value={form.password} onChange={set("password")} minLength={8} maxLength={16} required />
          </Field>
          <Field label="Role">
            <select
              className="h-8 w-full rounded-none border border-input bg-background px-2 text-xs"
              value={form.role}
              onChange={set("role")}
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
              <option value="owner">Store Owner</option>
            </select>
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={loading}>
              {loading ? "Creating…" : "Create"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
