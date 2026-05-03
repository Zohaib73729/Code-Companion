import { Link } from "wouter";
import { Product } from "@workspace/api-client-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, ShoppingCart } from "lucide-react";
import { useAddToCart, useAddToWishlist, useGetWishlist } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";

interface ProductCardProps {
  product: Product;
  index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const addToCartMutation = useAddToCart({
    mutation: {
      onSuccess: () => {
        toast({ title: "Added to cart", description: `${product.name} has been added to your cart.` });
        queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      },
    },
  });

  const addToWishlistMutation = useAddToWishlist({
    mutation: {
      onSuccess: () => {
        toast({ title: "Added to wishlist", description: `${product.name} saved to your wishlist.` });
        queryClient.invalidateQueries({ queryKey: ["/api/wishlist"] });
      },
    },
  });

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCartMutation.mutate({ data: { productId: product.id, quantity: 1 } });
  };

  const handleAddToWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    addToWishlistMutation.mutate({ data: { productId: product.id } });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Link href={`/products/${product.id}`}>
        <Card className="h-full flex flex-col group overflow-hidden border-border/50 hover:border-primary/50 transition-colors cursor-pointer data-[testid=card-product]" data-testid={`card-product-${product.id}`}>
          <div className="relative aspect-square overflow-hidden bg-muted/20">
            {product.discount > 0 && (
              <Badge className="absolute top-2 left-2 z-10" variant="destructive">
                {product.discount}% OFF
              </Badge>
            )}
            <img
              src={product.imageUrl || "/images/electronics.png"}
              alt={product.name}
              className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
              <Button
                variant="secondary"
                size="icon"
                className="h-8 w-8 rounded-full bg-background/80 backdrop-blur hover:bg-background shadow-sm"
                onClick={handleAddToWishlist}
                disabled={addToWishlistMutation.isPending}
                data-testid={`button-wishlist-${product.id}`}
              >
                <Heart className="h-4 w-4" />
                <span className="sr-only">Add to wishlist</span>
              </Button>
            </div>
          </div>
          
          <CardHeader className="p-4 pb-2 flex-none">
            <div className="flex justify-between items-start gap-2 mb-1">
              <Badge variant="outline" className="text-xs text-muted-foreground font-normal rounded-sm">
                {product.category}
              </Badge>
            </div>
            <h3 className="font-semibold text-base line-clamp-1 group-hover:text-primary transition-colors">
              {product.name}
            </h3>
          </CardHeader>
          
          <CardContent className="p-4 pt-0 flex-grow">
            <div className="flex items-end gap-2">
              <span className="text-lg font-bold tracking-tight">
                ${(product.price * (1 - product.discount / 100)).toFixed(2)}
              </span>
              {product.discount > 0 && (
                <span className="text-sm text-muted-foreground line-through mb-0.5">
                  ${product.price.toFixed(2)}
                </span>
              )}
            </div>
            <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
              {product.description}
            </p>
          </CardContent>
          
          <CardFooter className="p-4 pt-0 mt-auto">
            <Button
              className="w-full"
              variant={product.stock > 0 ? "default" : "secondary"}
              disabled={product.stock === 0 || addToCartMutation.isPending}
              onClick={handleAddToCart}
              data-testid={`button-add-cart-${product.id}`}
            >
              {product.stock > 0 ? (
                <>
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  Add to Cart
                </>
              ) : (
                "Out of Stock"
              )}
            </Button>
          </CardFooter>
        </Card>
      </Link>
    </motion.div>
  );
}