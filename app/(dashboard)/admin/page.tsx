"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { RouteGuard } from "@/components/route-guard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { adminApi } from "@/lib/api";
import { Users, Store, Star } from "lucide-react";

interface Stats {
  totalUsers: number;
  totalStores: number;
  totalRatings: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    adminApi
      .dashboard()
      .then(setStats)
      .catch((e) => toast.error(e.message));
  }, []);

  return (
    <RouteGuard allow={["admin"]}>
      <div className="flex flex-col gap-6">
        <h1 className="font-heading text-lg font-medium">Dashboard</h1>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            icon={<Users className="size-4 text-muted-foreground" />}
            label="Total Users"
            value={stats?.totalUsers}
          />
          <StatCard
            icon={<Store className="size-4 text-muted-foreground" />}
            label="Total Stores"
            value={stats?.totalStores}
          />
          <StatCard
            icon={<Star className="size-4 text-muted-foreground" />}
            label="Total Ratings"
            value={stats?.totalRatings}
          />
        </div>
      </div>
    </RouteGuard>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value?: number;
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          {icon}
          <CardTitle>{label}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <p className="font-heading text-2xl font-semibold">
          {value ?? "—"}
        </p>
      </CardContent>
    </Card>
  );
}
