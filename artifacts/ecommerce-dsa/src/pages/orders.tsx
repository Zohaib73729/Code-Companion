import { useListOrders, getListOrdersQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Package, ArrowRight, Layers, Clock, CheckCircle2, Truck } from "lucide-react";
import { format } from "date-fns";

export default function Orders() {
  const { data: listResponse, isLoading } = useListOrders({
    query: {
      queryKey: getListOrdersQueryKey()
    }
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending": return <Clock className="w-4 h-4" />;
      case "processing": return <Package className="w-4 h-4" />;
      case "shipped": return <Truck className="w-4 h-4" />;
      case "delivered": return <CheckCircle2 className="w-4 h-4" />;
      default: return <Package className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20";
      case "processing": return "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20";
      case "shipped": return "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20";
      case "delivered": return "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20";
      default: return "bg-muted text-muted-foreground border-border";
    }
  };

  if (isLoading) {
    return (
      <div className="container py-12 space-y-6">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-32 bg-muted animate-pulse rounded-xl" />
        ))}
      </div>
    );
  }

  const orders = listResponse?.orders || [];

  return (
    <div className="container py-8 lg:py-12 max-w-4xl mx-auto">
      <div className="flex items-end justify-between mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight">Order History</h1>
        <Badge variant="outline" className="hidden sm:flex items-center gap-1.5 px-3 py-1 font-normal bg-primary/5 border-primary/20 text-primary">
          <Layers className="w-3.5 h-3.5" /> History Stack (LIFO)
        </Badge>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-24 bg-muted/20 rounded-xl border border-dashed">
          <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
          <h3 className="text-xl font-bold mb-2">No orders yet</h3>
          <p className="text-muted-foreground mb-6">Your order history stack is currently empty.</p>
          <Link href="/products" className="text-primary font-medium hover:underline">
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
          {orders.map((order, index) => (
            <div key={order.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
              <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-background bg-muted text-muted-foreground shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 transition-colors group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary/20">
                <span className="text-xs font-bold">{orders.length - index - 1}</span>
              </div>
              <Card className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] hover:border-primary/30 transition-colors shadow-sm group-hover:shadow-md">
                <Link href={`/orders/${order.id}`}>
                  <CardHeader className="p-4 pb-2 sm:p-6 sm:pb-3 cursor-pointer">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-muted-foreground">
                        Order #{order.id}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {format(new Date(order.createdAt), "MMM d, yyyy")}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className={`capitalize gap-1.5 px-2.5 py-0.5 ${getStatusColor(order.status)}`}>
                        {getStatusIcon(order.status)} {order.status}
                      </Badge>
                      <span className="font-bold">${order.finalTotal.toFixed(2)}</span>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 pt-0 sm:p-6 sm:pt-0 cursor-pointer">
                    <div className="text-sm text-muted-foreground line-clamp-1 mb-4">
                      {order.items.map(i => `${i.quantity}x ${i.productName}`).join(", ")}
                    </div>
                    <div className="flex items-center text-sm font-medium text-primary group-hover:underline">
                      View receipt <ArrowRight className="w-4 h-4 ml-1" />
                    </div>
                  </CardContent>
                </Link>
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}