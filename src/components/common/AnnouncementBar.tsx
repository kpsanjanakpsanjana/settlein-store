import React from 'react';
import { Truck, Tag } from 'lucide-react';

export const AnnouncementBar: React.FC = () => {
  return (
    <div
      className="w-full bg-settle-text text-settle-cream py-2 text-xs md:text-sm font-medium tracking-wide box-border"
      style={{
        paddingLeft: 'clamp(16px, 2.5vw, 40px)',
        paddingRight: 'clamp(16px, 2.5vw, 40px)',
      }}
    >
      <div className="w-full flex items-center justify-between gap-4">
        <div className="hidden sm:flex items-center gap-2">
          <Truck className="w-3.5 h-3.5 text-settle-warmOrange" />
          <span>Free doorstep delivery on orders over ₹999</span>
        </div>

        <div className="flex-1 text-center sm:text-right flex items-center justify-center sm:justify-end gap-2">
          <Tag className="w-3.5 h-3.5 text-settle-softPeach" />
          <span>
            Use code <span className="font-bold text-settle-warmOrange tracking-wider">SETTLEIN10</span> for 10% off your move-in essentials!
          </span>
        </div>
      </div>
    </div>
  );
};
