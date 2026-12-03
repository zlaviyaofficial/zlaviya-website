import React from "react";
import { requireAdminOrManager } from "@/lib/auth-guards";
import { getAllOrders } from "@/lib/data/orders";
import OrdersTable from "./OrdersTable";

export default async function AdminOrdersPage() {
  await requireAdminOrManager();
  const orders = await getAllOrders();

  return <OrdersTable initialOrders={orders} />;
}
