import { useGetWishlist, getGetWishlistQueryKey, useRemoveFromWishlist, useAddToCart } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HeartOff, ShoppingCart, Loader2, Heart } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export default function Wishlist() {
  const { data: wishlist, isLoading } = useGetWishlist({
    query: {
      queryKey: getGetWishlistQueryKey()
    }
  });

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const removeMutation = useRemoveFromWishlist({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey() });
      }
    }
  });

  const addToCartMutation = useAddToCart({
    mutation: {
      onSuccess: () => {
        toast({ title: "Moved to cart" });
        queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      }
    }
  });

  const handleMoveToCart = (productId: number) => {
    addToCartMutation.mutate({ data: { productId, quantity: 1 } });
    removeMutation.mutate({ productId });
  };

  if (isLoading) {
    return <div className="container py-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  const products = wishlist?.products || [];

  if (products.length === 0) {
    return (
      <div className="container py-24 flex flex-col items-center justify-center text-center max-w-md mx-auto">
        <div className="w-20 h-20 bg-muted/50 rounded-full flex items-center justify-center mb-6">
          <Heart className="w-10 h-10 text-muted-foreground opacity-50" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Your wishlist is empty</h2>
        <p className="text-muted-foreground mb-8">Save items you like using O(1) set operations.</p>
        <Link href="/products" className="w-full">
          <Button size="lg" className="w-full">Explore Catalog</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-8 lg:py-12">
      <div className="flex items-end justify-between mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight mb-2">Wishlist</h1>
          <p className="text-muted-foreground">Your saved items collection (Hash Set)</p>
        </div>
        <Badge variant="secondary" className="text-sm px-3 py-1 font-medium">
          {products.length} items
        </Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((product, index) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            layout
          >
            <Card className="h-full flex flex-col group overflow-hidden border-border/50 shadow-sm hover:shadow-md transition-all">
              <div className="relative aspect-square overflow-hidden bg-muted/20">
                <Link href={`/products/${product.id}`}>
                  <img
                    src={product.imageUrl || "/images/electronics.png"}
                    alt={product.name}
                    className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
                  />
                </Link>
                <div className="absolute top-2 right-2 z-10">
                  <Button
                    variant="secondary"
                    size="icon"
                    className="h-8 w-8 rounded-full bg-background/80 backdrop-blur hover:bg-destructive hover:text-destructive-foreground shadow-sm transition-colors"
                    onClick={() => removeMutation.mutate({ productId: product.id })}
                    disabled={removeMutation.isPending}
                    title="Remove from wishlist"
                  >
                    <HeartOff className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <CardHeader className="p-4 pb-2 flex-none">
                <h3 className="font-semibold text-base line-clamp-1 group-hover:text-primary transition-colors">
                  <Link href={`/products/${product.id}`}>{product.name}</Link>
                </h3>
              </CardHeader>
              
              <CardContent className="p-4 pt-0 flex-grow">
                <div className="font-bold text-lg">
                  ${(product.price * (1 - product.discount / 100)).toFixed(2)}
                </div>
              </CardContent>
              
              <CardFooter className="p-4 pt-0 mt-auto">
                <Button
                  className="w-full"
                  variant={product.stock > 0 ? "default" : "secondary"}
                  disabled={product.stock === 0 || addToCartMutation.isPending}
                  onClick={() => handleMoveToCart(product.id)}
                  data-testid={`button-move-cart-${product.id}`}
                >
                  {product.stock > 0 ? (
                    <>
                      <ShoppingCart className="mr-2 h-4 w-4" />
                      Move to Cart
                    </>
                  ) : (
                    "Out of Stock"
                  )}
                </Button>
              </CardFooter>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}