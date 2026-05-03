import { useGetAdminStats, getGetAdminStatsQueryKey, useListAllOrders, getListAllOrdersQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck, Users, Package, ShoppingCart, DollarSign, ArrowRight } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function AdminDashboard() {
  const { isAdmin } = useAuth();
  
  const { data: stats, isLoading: statsLoading } = useGetAdminStats({
    query: {
      enabled: isAdmin,
      queryKey: getGetAdminStatsQueryKey()
    }
  });

  const { data: ordersData, isLoading: ordersLoading } = useListAllOrders({
    query: {
      enabled: isAdmin,
      queryKey: getListAllOrdersQueryKey()
    }
  });

  if (!isAdmin) {
    return <div className="container py-24 text-center">Unauthorized. Admin access required.</div>;
  }

  if (statsLoading || ordersLoading) {
    return <div className="container py-12"><div className="h-96 bg-muted animate-pulse rounded-xl" /></div>;
  }

  const statCards = [
    { title: "Total Revenue", value: `$${stats?.totalRevenue.toFixed(2)}`, icon: DollarSign, color: "text-green-500" },
    { title: "Total Orders", value: stats?.totalOrders, icon: ShoppingCart, color: "text-blue-500" },
    { title: "Products", value: stats?.totalProducts, icon: Package, color: "text-purple-500" },
    { title: "Users", value: stats?.totalUsers, icon: Users, color: "text-orange-500" },
  ];

  return (
    <div className="container py-8 lg:py-12 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-8 h-8 text-primary" /> Admin Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">System overview and management controls</p>
        </div>
        <Link href="/admin/products">
          <Button>Manage Products <ArrowRight className="w-4 h-4 ml-2" /></Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {statCards.map((card, i) => (
          <Card key={i} className="border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
              <card.icon className={`w-4 h-4 ${card.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{card.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <Card className="border shadow-sm">
            <CardHeader>
              <CardTitle>Recent Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg overflow-hidden">
                <div className="grid grid-cols-12 gap-4 p-4 bg-muted/40 text-sm font-medium text-muted-foreground border-b">
                  <div className="col-span-2">ID</div>
                  <div className="col-span-4">User</div>
                  <div className="col-span-3">Status</div>
                  <div className="col-span-3 text-right">Total</div>
                </div>
                <div className="divide-y">
                  {ordersData?.orders.slice(0, 10).map((order) => (
                    <div key={order.id} className="grid grid-cols-12 gap-4 p-4 items-center text-sm">
                      <div className="col-span-2 font-medium">#{order.id}</div>
                      <div className="col-span-4 text-muted-foreground line-clamp-1">{order.user?.email}</div>
                      <div className="col-span-3">
                        <Badge variant="outline" className="capitalize text-xs font-normal">
                          {order.status}
                        </Badge>
                      </div>
                      <div className="col-span-3 text-right font-medium">
                        ${order.finalTotal.toFixed(2)}
                      </div>
                    </div>
                  ))}
                  {(!ordersData?.orders || ordersData.orders.length === 0) && (
                    <div className="p-8 text-center text-muted-foreground">No orders found.</div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="border shadow-sm">
            <CardHeader>
              <CardTitle>Top Products</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {stats?.topProducts.map((p, i) => (
                  <div key={p.productId} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0">
                        {i + 1}
                      </div>
                      <div className="font-medium text-sm line-clamp-1">{p.productName}</div>
                    </div>
                    <div className="text-sm font-semibold text-right shrink-0 ml-4">
                      {p.totalSold} sold
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border shadow-sm bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle className="text-primary text-sm flex items-center">
                <ShieldCheck className="w-4 h-4 mr-2" /> Admin Privileges Active
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              You have full read/write access to the database. All operations map directly to RESTful endpoints with bounded complexity.
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}