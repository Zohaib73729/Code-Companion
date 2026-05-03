import { useGetCart, getGetCartQueryKey, useUpdateCartItem, useRemoveFromCart, useClearCart } from "@workspace/api-client-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, ShoppingCart, ArrowRight, Loader2, Network } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export default function Cart() {
  const { data: cart, isLoading } = useGetCart({
    query: {
      queryKey: getGetCartQueryKey()
    }
  });
  
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const updateMutation = useUpdateCartItem({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
      }
    }
  });

  const removeMutation = useRemoveFromCart({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({ title: "Item removed" });
      }
    }
  });

  const clearMutation = useClearCart({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({ title: "Cart cleared" });
      }
    }
  });

  if (isLoading) {
    return (
      <div className="container py-12 flex justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const items = cart?.items || [];
  const isEmpty = items.length === 0;

  if (isEmpty) {
    return (
      <div className="container py-24 flex flex-col items-center justify-center text-center max-w-md mx-auto">
        <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-6">
          <ShoppingCart className="w-10 h-10 text-muted-foreground" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
        <p className="text-muted-foreground mb-8">
          Looks like you haven't added anything yet. O(0) space complexity.
        </p>
        <Link href="/products" className="w-full">
          <Button size="lg" className="w-full">Continue Shopping</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-8 lg:py-12">
      <div className="flex items-end justify-between mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight">Shopping Cart</h1>
        <Badge variant="outline" className="hidden sm:flex items-center gap-1.5 px-3 py-1 font-normal bg-muted/30">
          <Network className="w-3.5 h-3.5" /> Dynamic Array (Vector) O(1) Access
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* Cart Items */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-card border shadow-sm rounded-xl overflow-hidden">
            <div className="hidden sm:grid grid-cols-12 gap-4 p-4 border-b bg-muted/40 text-sm font-medium text-muted-foreground">
              <div className="col-span-6">Product (Index Map)</div>
              <div className="col-span-3 text-center">Quantity</div>
              <div className="col-span-2 text-right">Total</div>
              <div className="col-span-1"></div>
            </div>
            
            <div className="divide-y">
              {items.map((item, index) => (
                <div key={item.productId} className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center group transition-colors hover:bg-muted/10">
                  <div className="col-span-1 sm:col-span-6 flex gap-4">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg bg-muted overflow-hidden shrink-0 border">
                      <img 
                        src={item.product.imageUrl || "/images/electronics.png"} 
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex flex-col justify-center">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 rounded-sm">[{index}]</Badge>
                      </div>
                      <Link href={`/products/${item.productId}`} className="font-semibold text-base sm:text-lg hover:text-primary transition-colors line-clamp-1">
                        {item.product.name}
                      </Link>
                      <div className="text-muted-foreground text-sm mt-1">
                        ${(item.product.price * (1 - item.product.discount / 100)).toFixed(2)}
                      </div>
                    </div>
                  </div>
                  
                  <div className="col-span-1 sm:col-span-3 flex items-center justify-between sm:justify-center">
                    <span className="sm:hidden text-sm font-medium">Quantity:</span>
                    <div className="flex items-center border rounded-md h-10 w-28">
                      <Button 
                        variant="ghost" 
                        size="icon"
                        className="h-full w-8 rounded-none rounded-l-md text-muted-foreground hover:text-foreground" 
                        onClick={() => updateMutation.mutate({ productId: item.productId, data: { quantity: item.quantity - 1 } })}
                        disabled={item.quantity <= 1 || updateMutation.isPending}
                      >
                        -
                      </Button>
                      <div className="flex-1 text-center text-sm font-medium">{item.quantity}</div>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        className="h-full w-8 rounded-none rounded-r-md text-muted-foreground hover:text-foreground" 
                        onClick={() => updateMutation.mutate({ productId: item.productId, data: { quantity: item.quantity + 1 } })}
                        disabled={item.quantity >= item.product.stock || updateMutation.isPending}
                      >
                        +
                      </Button>
                    </div>
                  </div>
                  
                  <div className="col-span-1 sm:col-span-2 flex items-center justify-between sm:justify-end font-semibold">
                    <span className="sm:hidden text-sm font-medium">Subtotal:</span>
                    ${item.subtotal.toFixed(2)}
                  </div>
                  
                  <div className="col-span-1 sm:col-span-1 flex justify-end">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      onClick={() => removeMutation.mutate({ productId: item.productId })}
                      disabled={removeMutation.isPending}
                      data-testid={`button-remove-${item.productId}`}
                    >
                      <Trash2 className="w-4 h-4" />
                      <span className="sr-only">Remove</span>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="p-4 bg-muted/20 border-t flex justify-end">
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-muted-foreground hover:text-destructive"
                onClick={() => clearMutation.mutate()}
                disabled={clearMutation.isPending}
              >
                Clear Cart (O(n) deletion)
              </Button>
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-4">
          <div className="bg-card border shadow-sm rounded-xl p-6 sticky top-24">
            <h2 className="text-xl font-bold tracking-tight mb-6">Order Summary</h2>
            
            <div className="space-y-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal ({cart.itemCount} items)</span>
                <span className="font-medium">${cart.total.toFixed(2)}</span>
              </div>
              
              {cart.discount > 0 && (
                <div className="flex justify-between text-green-600 dark:text-green-400">
                  <span>Discount applied</span>
                  <span className="font-medium">-${cart.discount.toFixed(2)}</span>
                </div>
              )}
              
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span className="font-medium">Free</span>
              </div>
              
              <Separator className="my-4" />
              
              <div className="flex justify-between items-center text-lg font-bold">
                <span>Total</span>
                <span>${cart.finalTotal.toFixed(2)}</span>
              </div>
            </div>
            
            <Button 
              size="lg" 
              className="w-full mt-8 text-base"
              onClick={() => setLocation("/checkout")}
              data-testid="button-checkout"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            
            <div className="mt-4 text-xs text-center text-muted-foreground">
              Secure checkout powered by state-of-the-art encryption algorithms.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}