import { useParams, Link } from "wouter";
import { useGetProduct, getGetProductQueryKey, useAddToCart, useAddToWishlist } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Heart, ArrowLeft, Loader2, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function ProductDetail() {
  const params = useParams();
  const id = params.id ? parseInt(params.id, 10) : 0;
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [quantity, setQuantity] = useState(1);

  const { data: product, isLoading, isError } = useGetProduct(id, {
    query: {
      enabled: !!id,
      queryKey: getGetProductQueryKey(id),
    }
  });

  const addToCartMutation = useAddToCart({
    mutation: {
      onSuccess: () => {
        toast({ title: "Added to cart", description: `${quantity}x ${product?.name} added.` });
        queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      }
    }
  });

  const addToWishlistMutation = useAddToWishlist({
    mutation: {
      onSuccess: () => {
        toast({ title: "Added to wishlist", description: `${product?.name} saved.` });
        queryClient.invalidateQueries({ queryKey: ["/api/wishlist"] });
      }
    }
  });

  if (isLoading) {
    return (
      <div className="container py-12">
        <div className="flex items-center gap-2 mb-8">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-4" />
          <Skeleton className="h-4 w-32" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <Skeleton className="aspect-square rounded-2xl" />
          <div className="space-y-6">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full mt-8" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="container py-24 text-center">
        <h2 className="text-2xl font-bold mb-4">Product not found</h2>
        <p className="text-muted-foreground mb-8">The product you're looking for doesn't exist or has been removed.</p>
        <Link href="/products">
          <Button>Back to Catalog</Button>
        </Link>
      </div>
    );
  }

  const finalPrice = product.price * (1 - product.discount / 100);

  return (
    <div className="container py-8 md:py-12">
      <Link href="/products" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to catalog
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
        {/* Image Gallery */}
        <div className="flex flex-col gap-4">
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted/20 border shadow-sm">
            {product.discount > 0 && (
              <Badge className="absolute top-4 left-4 z-10 px-3 py-1 text-sm" variant="destructive">
                {product.discount}% OFF
              </Badge>
            )}
            <img 
              src={product.imageUrl || "/images/electronics.png"} 
              alt={product.name}
              className="object-cover w-full h-full"
            />
          </div>
          
          <Alert className="bg-primary/5 text-primary border-primary/20 mt-4">
            <Info className="h-4 w-4" />
            <AlertDescription className="text-sm flex items-center justify-between w-full">
              <span>Fetched in O(1) via Hash Map lookup</span>
              <Badge variant="secondary" className="text-xs">ID: {product.id}</Badge>
            </AlertDescription>
          </Alert>
        </div>

        {/* Product Info */}
        <div className="flex flex-col">
          <div className="mb-2">
            <Badge variant="outline" className="font-normal rounded-sm mb-4">
              {product.category}
            </Badge>
          </div>
          
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4">{product.name}</h1>
          
          <div className="flex items-end gap-3 mb-6">
            <span className="text-3xl font-bold tracking-tight">${finalPrice.toFixed(2)}</span>
            {product.discount > 0 && (
              <span className="text-lg text-muted-foreground line-through mb-1">
                ${product.price.toFixed(2)}
              </span>
            )}
          </div>
          
          <div className="prose prose-sm md:prose-base dark:prose-invert mb-8 text-muted-foreground max-w-none">
            <p>{product.description}</p>
          </div>

          <div className="space-y-6 mt-auto">
            <div>
              <p className="text-sm font-medium mb-3">
                Availability: <span className={product.stock > 0 ? "text-green-600 dark:text-green-400" : "text-destructive"}>
                  {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
                </span>
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex items-center border rounded-md h-12 w-full sm:w-32 shrink-0">
                <Button 
                  variant="ghost" 
                  className="px-3 h-full rounded-none rounded-l-md" 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1 || product.stock === 0}
                >
                  -
                </Button>
                <div className="flex-1 text-center font-medium">{quantity}</div>
                <Button 
                  variant="ghost" 
                  className="px-3 h-full rounded-none rounded-r-md" 
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={quantity >= product.stock || product.stock === 0}
                >
                  +
                </Button>
              </div>
              
              <Button 
                size="lg" 
                className="flex-1 h-12 text-base"
                disabled={product.stock === 0 || addToCartMutation.isPending}
                onClick={() => addToCartMutation.mutate({ data: { productId: product.id, quantity } })}
                data-testid="button-add-cart-detail"
              >
                {addToCartMutation.isPending ? (
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                ) : (
                  <ShoppingCart className="w-5 h-5 mr-2" />
                )}
                Add to Cart
              </Button>
              
              <Button 
                size="lg" 
                variant="outline" 
                className="h-12 px-4 shrink-0"
                disabled={addToWishlistMutation.isPending}
                onClick={() => addToWishlistMutation.mutate({ data: { productId: product.id } })}
                data-testid="button-wishlist-detail"
              >
                {addToWishlistMutation.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Heart className="w-5 h-5" />
                )}
                <span className="sr-only">Add to Wishlist</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}