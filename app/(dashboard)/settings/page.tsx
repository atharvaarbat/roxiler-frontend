"use client";

import { useState } from "react";
import { toast } from "sonner";
import { RouteGuard } from "@/components/route-guard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { authApi } from "@/lib/api";

export default function SettingsPage() {
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);

  function set(field: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setLoading(true);
    try {
      await authApi.updatePassword(form.currentPassword, form.newPassword);
      toast.success("Password updated");
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update password");
    } finally {
      setLoading(false);
    }
  }

  return (
    <RouteGuard allow={["admin", "user", "owner"]}>
      <div className="flex flex-col gap-6">
        <h1 className="font-heading text-lg font-medium">Settings</h1>
        <Card className="max-w-sm">
          <CardHeader>
            <CardTitle>Change password</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="current">Current password</Label>
                <Input
                  id="current"
                  type="password"
                  value={form.currentPassword}
                  onChange={set("currentPassword")}
                  required
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="new">New password</Label>
                <Input
                  id="new"
                  type="password"
                  value={form.newPassword}
                  onChange={set("newPassword")}
                  minLength={8}
                  maxLength={16}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  8–16 chars, one uppercase, one special character
                </p>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="confirm">Confirm new password</Label>
                <Input
                  id="confirm"
                  type="password"
                  value={form.confirmPassword}
                  onChange={set("confirmPassword")}
                  required
                />
              </div>
              <Button type="submit" disabled={loading} size="sm">
                {loading ? "Updating…" : "Update password"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </RouteGuard>
  );
}
