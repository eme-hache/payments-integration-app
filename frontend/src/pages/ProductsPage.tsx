import React from 'react';
import { useProducts } from '../hooks/ui/useProducts';
import ProductList from '../components/products/ProductList';

const ProductsPage: React.FC = () => {
  const { items, loading, error, refreshProducts } = useProducts();

  if (loading && items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
        <div className="w-12 h-12 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-400 font-medium animate-pulse">Loading amazing products...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 p-6 rounded-3xl border border-red-100 text-center max-w-md mx-auto my-20">
        <p className="text-red-600 font-medium">{error}</p>
        <button 
          onClick={refreshProducts}
          className="mt-4 px-6 py-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col gap-2">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
          Find your <span className="bg-gradient-to-r from-brand-primary to-brand-secondary bg-clip-text text-transparent">perfect</span> match
        </h1>
        <p className="text-slate-500 max-w-xl">
          Discover our curated collection of premium products with secure checkout and fast delivery nationwide.
        </p>
      </header>

      <ProductList items={items} />
    </div>
  );
};

export default ProductsPage;
