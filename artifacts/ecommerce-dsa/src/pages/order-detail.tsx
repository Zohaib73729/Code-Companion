import { useParams, Link } from "wouter";
import { useGetOrder, getGetOrderQueryKey } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Printer, FileText, Calendar, MapPin, CreditCard } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";

export default function OrderDetail() {
  const params = useParams();
  const id = params.id ? parseInt(params.id, 10) : 0;

  const { data: order, isLoading } = useGetOrder(id, {
    query: {
      enabled: !!id,
      queryKey: getGetOrderQueryKey(id)
    }
  });

  if (isLoading) {
    return <div className="container py-12"><div className="h-96 bg-muted animate-pulse rounded-xl max-w-3xl mx-auto" /></div>;
  }

  if (!order) {
    return <div className="container py-24 text-center">Order not found</div>;
  }

  return (
    <div className="container py-8 lg:py-12 max-w-3xl mx-auto">
      <Link href="/orders" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to orders
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight mb-2">Order #{order.id}</h1>
          <div className="flex items-center gap-3 text-muted-foreground text-sm">
            <span className="flex items-center"><Calendar className="w-4 h-4 mr-1.5" /> {format(new Date(order.createdAt), "MMMM d, yyyy 'at' h:mm a")}</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge className="capitalize px-3 py-1 text-sm font-medium" variant={order.status === 'delivered' ? 'default' : 'secondary'}>
            {order.status}
          </Badge>
          <Button variant="outline" size="sm" className="hidden sm:flex" onClick={() => window.print()}>
            <Printer className="w-4 h-4 mr-2" /> Print
          </Button>
        </div>
      </div>

      <Card className="border shadow-sm overflow-hidden print:shadow-none print:border-none print:p-0">
        <div className="h-2 bg-primary/20 w-full" />
        <CardHeader className="bg-muted/10 border-b">
          <CardTitle className="flex items-center text-lg">
            <FileText className="w-5 h-5 mr-2 text-primary" /> Digital Receipt
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="p-6 md:p-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm">
              <div>
                <h3 className="font-semibold text-muted-foreground mb-3 flex items-center">
                  <MapPin className="w-4 h-4 mr-1.5" /> Shipping Address
                </h3>
                <div className="bg-muted/30 p-4 rounded-lg whitespace-pre-wrap">
                  {order.shippingAddress}
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-muted-foreground mb-3 flex items-center">
                  <CreditCard className="w-4 h-4 mr-1.5" /> Payment Method
                </h3>
                <div className="bg-muted/30 p-4 rounded-lg capitalize">
                  {order.paymentMethod.replace("_", " ")}
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-muted-foreground mb-4">Items Ordered</h3>
              <div className="border rounded-lg overflow-hidden">
                <div className="grid grid-cols-12 gap-4 p-3 bg-muted/40 text-xs font-medium text-muted-foreground border-b">
                  <div className="col-span-6 md:col-span-8">Product</div>
                  <div className="col-span-3 md:col-span-2 text-center">Qty</div>
                  <div className="col-span-3 md:col-span-2 text-right">Price</div>
                </div>
                <div className="divide-y">
                  {order.items.map((item) => (
                    <div key={item.productId} className="grid grid-cols-12 gap-4 p-3 items-center text-sm">
                      <div className="col-span-6 md:col-span-8 font-medium line-clamp-2">
                        {item.productName}
                      </div>
                      <div className="col-span-3 md:col-span-2 text-center">
                        {item.quantity}
                      </div>
                      <div className="col-span-3 md:col-span-2 text-right font-medium">
                        ${item.subtotal.toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <div className="w-full sm:w-64 space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">${order.total.toFixed(2)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-green-600 dark:text-green-400">
                    <span>Discount</span>
                    <span className="font-medium">-${order.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="font-medium">Free</span>
                </div>
                <Separator />
                <div className="flex justify-between items-center text-lg font-bold">
                  <span>Total</span>
                  <span>${order.finalTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <div className="mt-8 text-center text-sm text-muted-foreground">
        Order data stored in relational tables ensuring ACID compliance.
      </div>
    </div>
  );
}