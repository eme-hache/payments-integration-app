import React from 'react';
import { motion } from 'framer-motion';
import type { Product } from '../../types/product';
import ProductCard from './ProductCard';

interface ProductListProps {
  items: Product[];
}

const ProductList: React.FC<ProductListProps> = ({ items }) => {
  return (
    <motion.ul
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
      initial="hidden"
      animate="visible"
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: 0.1
          }
        }
      }}
    >
      {items.map((product) => (
        <ProductCard key={product.id} {...product} />
      ))}
    </motion.ul>
  );
};

export default ProductList;
