"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { RouteGuard } from "@/components/route-guard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StarRating } from "@/components/star-rating";
import { ownerApi, type OwnerStore } from "@/lib/api";

export default function OwnerDashboard() {
  const [stores, setStores] = useState<OwnerStore[]>([]);

  useEffect(() => {
    ownerApi
      .dashboard()
      .then((r) => setStores(r.stores))
      .catch((e) => toast.error(e.message));
  }, []);

  return (
    <RouteGuard allow={["owner"]}>
      <div className="flex flex-col gap-6">
        <h1 className="font-heading text-lg font-medium">My Stores</h1>

        {stores.length === 0 && (
          <p className="text-sm text-muted-foreground">
            No stores assigned to your account yet.
          </p>
        )}

        {stores.map((store) => (
          <Card key={store.id}>
            <CardHeader className="border-b">
              <div className="flex items-start justify-between">
                <div className="flex flex-col gap-1">
                  <CardTitle>{store.name}</CardTitle>
                  <p className="text-xs text-muted-foreground">{store.address}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <div className="flex items-center gap-2">
                    <StarRating value={store.averageRating} readonly />
                    <span className="text-sm font-medium">
                      {store.averageRating > 0
                        ? store.averageRating.toFixed(1)
                        : "—"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {store.ratingCount} rating{store.ratingCount !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              {store.raters.length === 0 ? (
                <p className="text-xs text-muted-foreground">No ratings yet.</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Rating</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {store.raters.map((r) => (
                      <TableRow key={r.userId}>
                        <TableCell>{r.name}</TableCell>
                        <TableCell>{r.email}</TableCell>
                        <TableCell>
                          <StarRating value={r.rating} readonly />
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {new Date(r.ratedAt).toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </RouteGuard>
  );
}
