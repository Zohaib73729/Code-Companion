import { Link } from "wouter";
import { useListProducts, getListProductsQueryKey } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { ArrowRight, Search, Code2, ShieldCheck, Zap } from "lucide-react";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  const { data: listResponse, isLoading } = useListProducts(
    { sortOrder: "desc" },
    {
      query: {
        queryKey: getListProductsQueryKey({ sortOrder: "desc" }),
      },
    }
  );

  const featuredProducts = listResponse?.products?.slice(0, 8) || [];

  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-background border-b border-border/40">
        <div className="absolute inset-0 bg-grid-slate-200/20 dark:bg-grid-slate-800/20 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))] dark:[mask-image:linear-gradient(0deg,rgba(255,255,255,0.1),rgba(255,255,255,0.5))]" />
        <div className="container relative py-20 lg:py-32 flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Badge variant="outline" className="mb-6 px-3 py-1 rounded-full bg-muted/50 font-normal">
              <Code2 className="w-3 h-3 mr-2 inline" />
              O(1) Shopping Experience
            </Badge>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 max-w-4xl mx-auto leading-tight">
              Premium Gear for <span className="text-primary">Optimized</span> Developers
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              Discover tools, tech, and lifestyle products curated for those who appreciate clean architecture and efficient algorithms.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-md mx-auto">
              <Link href="/products" className="w-full">
                <Button size="lg" className="w-full text-base font-semibold" data-testid="button-shop-now">
                  Shop Catalog <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Search Preview */}
      <section className="py-12 bg-muted/30">
        <div className="container">
          <div className="max-w-2xl mx-auto relative group">
            <div className="absolute inset-0 bg-primary/10 rounded-xl blur-xl transition-all group-hover:bg-primary/20" />
            <div className="relative flex items-center bg-background rounded-xl border shadow-sm p-2">
              <Search className="w-6 h-6 text-muted-foreground ml-3" />
              <Input 
                placeholder="Search products (Binary Search O(log n))..." 
                className="border-0 focus-visible:ring-0 text-lg py-6 shadow-none"
                readOnly
              />
              <Link href="/products">
                <Button size="lg" className="rounded-lg ml-2" data-testid="button-search-preview">
                  Search
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20">
        <div className="container">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-3xl font-bold tracking-tight mb-2">Featured Picks</h2>
              <p className="text-muted-foreground">O(n) linear scan of our top items.</p>
            </div>
            <Link href="/products">
              <Button variant="ghost" className="hidden sm:flex" data-testid="link-view-all">
                View all <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="h-[360px] bg-muted animate-pulse rounded-xl" />
              ))}
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-muted/20 rounded-xl border border-dashed">
              <p className="text-muted-foreground">No products found.</p>
            </div>
          )}
          
          <div className="mt-8 text-center sm:hidden">
            <Link href="/products">
              <Button variant="outline" className="w-full">
                View all products
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-muted/30 border-t">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="flex flex-col items-center text-center p-6">
              <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-6">
                <Zap className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-3">Fast Delivery</h3>
              <p className="text-muted-foreground">Optimized routing algorithms ensure your packages arrive with minimal latency.</p>
            </div>
            <div className="flex flex-col items-center text-center p-6">
              <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-6">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-3">Secure Transactions</h3>
              <p className="text-muted-foreground">Cryptographically secure payments using state-of-the-art encryption algorithms.</p>
            </div>
            <div className="flex flex-col items-center text-center p-6">
              <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mb-6">
                <Code2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold mb-3">Developer Focused</h3>
              <p className="text-muted-foreground">Curated specifically for engineers, designers, and algorithmic thinkers.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}