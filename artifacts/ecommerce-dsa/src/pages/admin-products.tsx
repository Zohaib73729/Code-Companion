import { useState } from "react";
import { useListProducts, getListProductsQueryKey, useCreateProduct, useUpdateProduct, useDeleteProduct, Product } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Plus, Edit2, Trash2, Loader2, Save, X } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";

export default function AdminProducts() {
  const { isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<Partial<Product>>({});
  
  const [isAdding, setIsAdding] = useState(false);

  const { data: listResponse, isLoading } = useListProducts(
    {},
    { query: { enabled: isAdmin, queryKey: getListProductsQueryKey({}) } }
  );

  const createMutation = useCreateProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: "Product created" });
        setIsAdding(false);
        setEditForm({});
        queryClient.invalidateQueries({ queryKey: getListProductsQueryKey({}) });
      }
    }
  });

  const updateMutation = useUpdateProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: "Product updated" });
        setEditingId(null);
        queryClient.invalidateQueries({ queryKey: getListProductsQueryKey({}) });
      }
    }
  });

  const deleteMutation = useDeleteProduct({
    mutation: {
      onSuccess: () => {
        toast({ title: "Product deleted" });
        queryClient.invalidateQueries({ queryKey: getListProductsQueryKey({}) });
      }
    }
  });

  if (!isAdmin) return <div className="container py-24 text-center">Unauthorized.</div>;
  if (isLoading) return <div className="container py-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  const products = listResponse?.products || [];

  const handleEditClick = (product: Product) => {
    setEditingId(product.id);
    setEditForm({ ...product });
    setIsAdding(false);
  };

  const handleSaveEdit = (id: number) => {
    updateMutation.mutate({ 
      id, 
      data: {
        name: editForm.name,
        description: editForm.description,
        price: Number(editForm.price),
        stock: Number(editForm.stock),
        category: editForm.category,
        imageUrl: editForm.imageUrl,
        discount: Number(editForm.discount) || 0
      } 
    });
  };

  const handleSaveNew = () => {
    if (!editForm.name || !editForm.price || !editForm.category) {
      toast({ title: "Validation Error", description: "Name, price, and category required", variant: "destructive" });
      return;
    }
    createMutation.mutate({
      data: {
        name: editForm.name,
        description: editForm.description || "",
        price: Number(editForm.price),
        stock: Number(editForm.stock) || 0,
        category: editForm.category,
        imageUrl: editForm.imageUrl || "",
        discount: Number(editForm.discount) || 0
      }
    });
  };

  return (
    <div className="container py-8 lg:py-12 max-w-6xl mx-auto">
      <Link href="/admin" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
      </Link>

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight">Manage Products</h1>
        <Button onClick={() => { setIsAdding(true); setEditingId(null); setEditForm({}); }}>
          <Plus className="w-4 h-4 mr-2" /> Add New Product
        </Button>
      </div>

      <div className="space-y-4">
        {isAdding && (
          <Card className="border-primary/50 shadow-sm border-2">
            <CardContent className="p-6">
              <h3 className="font-bold text-lg mb-4">Create New Product</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div className="space-y-2 lg:col-span-2">
                  <label className="text-xs font-medium">Name</label>
                  <Input value={editForm.name || ""} onChange={(e) => setEditForm({...editForm, name: e.target.value})} placeholder="Product Name" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium">Category</label>
                  <Input value={editForm.category || ""} onChange={(e) => setEditForm({...editForm, category: e.target.value})} placeholder="Category" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium">Image URL</label>
                  <Input value={editForm.imageUrl || ""} onChange={(e) => setEditForm({...editForm, imageUrl: e.target.value})} placeholder="/images/..." />
                </div>
                <div className="space-y-2 lg:col-span-4">
                  <label className="text-xs font-medium">Description</label>
                  <Textarea value={editForm.description || ""} onChange={(e) => setEditForm({...editForm, description: e.target.value})} placeholder="Description" rows={2} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium">Price ($)</label>
                  <Input type="number" step="0.01" value={editForm.price || ""} onChange={(e) => setEditForm({...editForm, price: parseFloat(e.target.value)})} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium">Stock</label>
                  <Input type="number" value={editForm.stock || ""} onChange={(e) => setEditForm({...editForm, stock: parseInt(e.target.value)})} />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium">Discount (%)</label>
                  <Input type="number" value={editForm.discount || ""} onChange={(e) => setEditForm({...editForm, discount: parseInt(e.target.value)})} />
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <Button variant="outline" onClick={() => setIsAdding(false)}>Cancel</Button>
                <Button onClick={handleSaveNew} disabled={createMutation.isPending}>
                  {createMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <Save className="w-4 h-4 mr-2" />} Save Product
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {products.map(product => (
          <Card key={product.id} className="overflow-hidden border shadow-sm">
            {editingId === product.id ? (
              <CardContent className="p-6 bg-muted/20">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                  <div className="space-y-2 lg:col-span-2">
                    <label className="text-xs font-medium">Name</label>
                    <Input value={editForm.name || ""} onChange={(e) => setEditForm({...editForm, name: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium">Category</label>
                    <Input value={editForm.category || ""} onChange={(e) => setEditForm({...editForm, category: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium">Image URL</label>
                    <Input value={editForm.imageUrl || ""} onChange={(e) => setEditForm({...editForm, imageUrl: e.target.value})} />
                  </div>
                  <div className="space-y-2 lg:col-span-4">
                    <label className="text-xs font-medium">Description</label>
                    <Textarea value={editForm.description || ""} onChange={(e) => setEditForm({...editForm, description: e.target.value})} rows={2} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium">Price ($)</label>
                    <Input type="number" step="0.01" value={editForm.price || ""} onChange={(e) => setEditForm({...editForm, price: parseFloat(e.target.value)})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium">Stock</label>
                    <Input type="number" value={editForm.stock || ""} onChange={(e) => setEditForm({...editForm, stock: parseInt(e.target.value)})} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-medium">Discount (%)</label>
                    <Input type="number" value={editForm.discount || ""} onChange={(e) => setEditForm({...editForm, discount: parseInt(e.target.value)})} />
                  </div>
                </div>
                <div className="flex justify-end gap-2 mt-4">
                  <Button variant="ghost" size="sm" onClick={() => setEditingId(null)}><X className="w-4 h-4 mr-2" /> Cancel</Button>
                  <Button size="sm" onClick={() => handleSaveEdit(product.id)} disabled={updateMutation.isPending}>
                    {updateMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <Save className="w-4 h-4 mr-2" />} Save Changes
                  </Button>
                </div>
              </CardContent>
            ) : (
              <div className="flex flex-col md:flex-row items-start md:items-center gap-4 p-4 md:p-6">
                <div className="w-16 h-16 bg-muted rounded-md shrink-0 overflow-hidden border hidden sm:block">
                  <img src={product.imageUrl || "/images/electronics.png"} alt={product.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-lg truncate">{product.name}</h3>
                    <Badge variant="outline" className="text-xs font-normal shrink-0">{product.category}</Badge>
                  </div>
                  <div className="text-sm text-muted-foreground flex gap-4">
                    <span>${product.price.toFixed(2)}</span>
                    <span>Stock: {product.stock}</span>
                    {product.discount > 0 && <span className="text-destructive">{product.discount}% OFF</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 self-end md:self-auto w-full md:w-auto justify-end mt-4 md:mt-0">
                  <Button variant="outline" size="sm" onClick={() => handleEditClick(product)}>
                    <Edit2 className="w-4 h-4 mr-2" /> Edit
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => {
                      if (confirm("Are you sure you want to delete this product?")) {
                        deleteMutation.mutate({ id: product.id });
                      }
                    }}
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}