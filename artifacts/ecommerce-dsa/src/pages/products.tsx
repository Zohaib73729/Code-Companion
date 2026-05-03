import { useState } from "react";
import { useListProducts, getListProductsQueryKey, ListProductsSortBy, ListProductsSortOrder } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Filter, SlidersHorizontal, Info } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { useDebounce } from "@/hooks/use-debounce";

export default function Products() {
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebounce(searchTerm, 300);
  
  const [sortBy, setSortBy] = useState<ListProductsSortBy>(ListProductsSortBy.name);
  const [sortOrder, setSortOrder] = useState<ListProductsSortOrder>(ListProductsSortOrder.asc);
  const [category, setCategory] = useState<string>("all");

  const queryParams = {
    q: debouncedSearch || undefined,
    sortBy,
    sortOrder,
    category: category !== "all" ? category : undefined,
  };

  const { data: listResponse, isLoading } = useListProducts(
    queryParams,
    {
      query: {
        queryKey: getListProductsQueryKey(queryParams),
      }
    }
  );

  const getAlgorithmBadge = () => {
    if (debouncedSearch) {
      return { text: "Binary Search applied", variant: "secondary" as const };
    }
    if (sortBy === ListProductsSortBy.price) {
      return { text: "QuickSort applied", variant: "default" as const };
    }
    if (sortBy === ListProductsSortBy.name) {
      return { text: "MergeSort applied", variant: "default" as const };
    }
    return { text: "Linear Scan applied", variant: "outline" as const };
  };

  const algoBadge = getAlgorithmBadge();

  return (
    <div className="container py-8 lg:py-12">
      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Sidebar Filters - Desktop */}
        <aside className="hidden md:block w-64 flex-shrink-0 space-y-6">
          <div>
            <h2 className="text-lg font-bold mb-4 tracking-tight">Categories</h2>
            <div className="space-y-2">
              {["all", "Electronics", "Clothing", "Books", "Home", "Sports", "Toys"].map((cat) => (
                <Button
                  key={cat}
                  variant={category === cat ? "secondary" : "ghost"}
                  className="w-full justify-start font-normal capitalize"
                  onClick={() => setCategory(cat)}
                  data-testid={`button-category-${cat.toLowerCase()}`}
                >
                  {cat}
                </Button>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-lg font-bold mb-4 tracking-tight">Sort By</h2>
            <Select value={`${sortBy}-${sortOrder}`} onValueChange={(val) => {
              const [by, order] = val.split("-");
              setSortBy(by as ListProductsSortBy);
              setSortOrder(order as ListProductsSortOrder);
            }}>
              <SelectTrigger data-testid="select-sort">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name-asc">Name (A-Z)</SelectItem>
                <SelectItem value="name-desc">Name (Z-A)</SelectItem>
                <SelectItem value="price-asc">Price (Low to High)</SelectItem>
                <SelectItem value="price-desc">Price (High to Low)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mt-8">
            <div className="flex items-center gap-2 mb-2 text-primary font-semibold">
              <Info className="w-4 h-4" />
              <span className="text-sm">Algorithm Insight</span>
            </div>
            <p className="text-xs text-muted-foreground mb-3">
              Sorting large product sets is done efficiently using Divide and Conquer algorithms.
            </p>
            <Badge variant={algoBadge.variant} className="w-full justify-center">
              {algoBadge.text}
            </Badge>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-col gap-4 mb-8">
            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-extrabold tracking-tight">Catalog</h1>
              
              {/* Mobile Filter Trigger */}
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" className="md:hidden" data-testid="button-mobile-filters">
                    <Filter className="w-4 h-4 mr-2" />
                    Filters
                  </Button>
                </SheetTrigger>
                <SheetContent side="right">
                  <SheetHeader>
                    <SheetTitle>Filters</SheetTitle>
                  </SheetHeader>
                  <div className="py-6 space-y-6">
                    <div>
                      <Label className="mb-3 block text-base">Categories</Label>
                      <div className="space-y-2">
                        {["all", "Electronics", "Clothing", "Books", "Home", "Sports", "Toys"].map((cat) => (
                          <Button
                            key={cat}
                            variant={category === cat ? "secondary" : "ghost"}
                            className="w-full justify-start font-normal capitalize"
                            onClick={() => setCategory(cat)}
                          >
                            {cat}
                          </Button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <Label className="mb-3 block text-base">Sort By</Label>
                      <Select value={`${sortBy}-${sortOrder}`} onValueChange={(val) => {
                        const [by, order] = val.split("-");
                        setSortBy(by as ListProductsSortBy);
                        setSortOrder(order as ListProductsSortOrder);
                      }}>
                        <SelectTrigger>
                          <SelectValue placeholder="Sort by" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="name-asc">Name (A-Z)</SelectItem>
                          <SelectItem value="name-desc">Name (Z-A)</SelectItem>
                          <SelectItem value="price-asc">Price (Low to High)</SelectItem>
                          <SelectItem value="price-desc">Price (High to Low)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
            
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search catalog... (Binary Search via indexed DB)"
                className="pl-10 h-12 text-base bg-background shadow-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                data-testid="input-search"
              />
            </div>
            
            <div className="flex items-center justify-between text-sm text-muted-foreground mt-2">
              <span>{listResponse?.total || 0} products found</span>
              <Badge variant="secondary" className="hidden sm:inline-flex rounded-full text-xs font-normal">
                {listResponse?.algorithm || algoBadge.text}
              </Badge>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-[360px] bg-muted animate-pulse rounded-xl" />
              ))}
            </div>
          ) : listResponse?.products && listResponse.products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {listResponse.products.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-24 text-center bg-muted/20 rounded-xl border border-dashed">
              <Search className="w-12 h-12 text-muted-foreground mb-4 opacity-20" />
              <h3 className="text-xl font-bold mb-2">No products found</h3>
              <p className="text-muted-foreground max-w-sm">
                Try adjusting your search or filters to find what you're looking for.
              </p>
              <Button 
                variant="outline" 
                className="mt-6"
                onClick={() => {
                  setSearchTerm("");
                  setCategory("all");
                }}
              >
                Clear all filters
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}