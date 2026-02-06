import React from 'react';
import { useAppDispatch } from '../../hooks/useRedux';
import { addToCart } from '../../store/slices/cartSlice';
import { Plus, Package } from 'lucide-react';
import { motion } from 'framer-motion';
import { formatPrice } from '../../utils/payment';

interface ProductCardProps {
  id: string;
  name: string;
  price: number;
  stock: number;
  description: string;
  imageUrl?: string;
}

const ProductCard: React.FC<ProductCardProps> = ({ id, name, price, stock, description, imageUrl }) => {
  const dispatch = useAppDispatch();

  const handleAddToCart = () => {
    dispatch(addToCart({
      id,
      name,
      price,
      quantity: 1,
      stock,
      imageUrl: imageUrl || `https://api.dicebear.com/7.x/shapes/svg?seed=${name}`
    }));
  };

  return (
    <motion.li
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      className="bg-white rounded-3xl p-4 shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100"
    >
      <article className="flex flex-col gap-4">
        <div className="aspect-square bg-slate-50 rounded-2xl overflow-hidden relative group">
          <img
            src={imageUrl || `https://api.dicebear.com/7.x/shapes/svg?seed=${name}`}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {stock <= 5 && (
            <span className="absolute top-3 right-3 bg-red-100 text-red-600 text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">
              Only {stock} left
            </span>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <h3 className="font-bold text-slate-800 text-lg truncate">{name}</h3>
          <p className="text-sm text-slate-500 line-clamp-2 h-10 leading-relaxed">{description}</p>
        </div>

        <div className="flex flex-row justify-between gap-4 items-end">
          <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-50">
            <div className="flex flex-col">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Price</span>
              <span className="text-xl font-bold text-slate-900">
                {formatPrice(price)}
              </span>
              <span className="text-[10px] text-slate-500 font-medium mt-1">
                Available: {stock}
              </span>
            </div>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={stock === 0}
            className={`p-3 rounded-2xl transition-all duration-300 ${stock > 0
              ? 'bg-brand-primary text-white hover:bg-brand-primary/90 shadow-lg shadow-brand-primary/20 hover:scale-110'
              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
          >
            {stock > 0 ? <Plus size={20} /> : <Package size={20} />}
          </button>
        </div>
      </article>
    </motion.li >
  );
};

export default ProductCard;
