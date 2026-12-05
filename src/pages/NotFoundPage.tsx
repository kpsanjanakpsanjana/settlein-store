import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ShoppingBag } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="py-24 max-w-md mx-auto text-center px-4 space-y-6">
      <div className="w-20 h-20 rounded-full bg-settle-softPeach/50 text-settle-text flex items-center justify-center mx-auto text-3xl font-bold font-serif">
        404
      </div>
      <h1 className="font-serif text-3xl font-bold text-settle-text">
        Room Not Found
      </h1>
      <p className="text-sm text-settle-mutedText max-w-sm mx-auto">
        The page you are looking for might have been rearranged or moved to another block.
      </p>
      <div className="flex justify-center gap-3 pt-2">
        <Link to="/" className="btn-primary text-xs py-2.5 px-5 flex items-center gap-2">
          <Home className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
        <Link to="/shop" className="btn-secondary text-xs py-2.5 px-5 flex items-center gap-2">
          <ShoppingBag className="w-4 h-4" />
          <span>Browse Catalog</span>
        </Link>
      </div>
    </div>
  );
};
