import { Link } from 'react-router-dom';
import type { Property } from '../types';
import { 
  MapPin, Bed, Bath, Car, PawPrint, Eye, Calendar, Pencil, Trash2, Heart
} from 'lucide-react';

interface PropertyCardProps {
  property: Property;
  onEdit?: (property: Property) => void;
  onDelete?: (id: string) => void;
  showActions?: boolean;
  isFavorited?: boolean;
  onFavoriteToggle?: (id: string) => void;
  showFavoriteButton?: boolean;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ 
  property, 
  onEdit, 
  onDelete,
  showActions = false,
  isFavorited = false,
  onFavoriteToggle,
  showFavoriteButton = false
}) => {
  // Format currency to INR
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return (
          <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30">
            Active
          </span>
        );
      case 'paused':
        return (
          <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30">
            Paused
          </span>
        );
      case 'rented':
        return (
          <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400 border border-blue-100 dark:border-blue-900/30">
            Rented
          </span>
        );
      default:
        return null;
    }
  };

  // Safe fallback for images
  const coverImage = property.images && property.images.length > 0 
    ? property.images[0] 
    : 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600&auto=format&fit=crop&q=60';

  return (
    <div className="group glass-card rounded-3xl overflow-hidden border border-slate-200/50 dark:border-slate-800/40 hover:border-primary-500/30 dark:hover:border-primary-500/20 transition-all duration-300 flex flex-col h-full hover:shadow-xl hover:shadow-slate-100/40 dark:hover:shadow-black/40">
      
      {/* Property Image Container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-900 shrink-0">
        <Link to={`/properties/${property.id}`} className="w-full h-full block">
          <img 
            src={coverImage} 
            alt={property.title} 
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
        
        {/* Badges on Image */}
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          <span className="px-2.5 py-1 text-xs font-bold text-white bg-slate-900/70 backdrop-blur-md rounded-lg capitalize">
            {property.propertyType}
          </span>
        </div>

        {/* Status Badge */}
        <div className="absolute top-4 right-4">
          {getStatusBadge(property.status)}
        </div>

        {/* Rent Tag */}
        <div className="absolute bottom-4 left-4 px-3 py-1.5 rounded-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/50 dark:border-slate-800/50 shadow-md">
          <span className="text-primary-600 dark:text-primary-400 font-extrabold text-base">
            {formatPrice(property.rent)}
            <span className="text-[10px] text-slate-400 font-medium lowercase">/mo</span>
          </span>
        </div>

        {/* Favorite Heart Button */}
        {showFavoriteButton && onFavoriteToggle && (
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onFavoriteToggle(property.id);
            }}
            className={`absolute bottom-4 right-4 p-2 rounded-xl backdrop-blur-md shadow-md transition-all duration-300 border cursor-pointer ${
              isFavorited
                ? 'bg-rose-500 border-rose-600 text-white hover:bg-rose-600'
                : 'bg-white/90 dark:bg-slate-900/90 border-slate-200/50 dark:border-slate-800/50 text-slate-600 dark:text-slate-300 hover:text-rose-500 dark:hover:text-rose-400'
            }`}
            title={isFavorited ? "Remove from Favorites" : "Add to Favorites"}
          >
            <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
          </button>
        )}
      </div>

      {/* Property Details */}
      <div className="p-5 flex flex-col flex-grow justify-between space-y-4">
        <div className="space-y-2">
          {/* Title */}
          <h3 className="font-bold text-lg text-slate-800 dark:text-white line-clamp-1 leading-snug group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
            <Link to={`/properties/${property.id}`}>
              {property.title}
            </Link>
          </h3>

          {/* Location */}
          <p className="text-slate-400 text-xs flex items-center space-x-1.5">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
            <span className="truncate">{property.address}, {property.city}</span>
          </p>

          {/* Short Description */}
          <p className="text-slate-500 dark:text-slate-400 text-xs line-clamp-2 leading-relaxed">
            {property.description}
          </p>
        </div>

        {/* Core Specs Grid */}
        <div className="grid grid-cols-2 gap-y-2 pt-2 border-t border-slate-100 dark:border-slate-800/60">
          <div className="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400">
            <Bed className="w-4 h-4 text-slate-400" />
            <span>{property.bedrooms} {property.bedrooms === 1 ? 'Bed' : 'Beds'}</span>
          </div>
          <div className="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400">
            <Bath className="w-4 h-4 text-slate-400" />
            <span>{property.bathrooms} {property.bathrooms === 1 ? 'Bath' : 'Baths'}</span>
          </div>
          <div className="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400">
            <Car className="w-4 h-4 text-slate-400" />
            <span>{property.parking ? 'Parking' : 'No Parking'}</span>
          </div>
          <div className="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400">
            <PawPrint className="w-4 h-4 text-slate-400" />
            <span>{property.petFriendly ? 'Pets allowed' : 'No Pets'}</span>
          </div>
        </div>

        {/* Footer Meta */}
        <div className="flex justify-between items-center pt-3 border-t border-slate-100 dark:border-slate-800/60 text-[11px] text-slate-400">
          <div className="flex items-center space-x-1">
            <Calendar className="w-3.5 h-3.5" />
            <span>Avail: {property.availableFrom}</span>
          </div>
          <div className="flex items-center space-x-1">
            <Eye className="w-3.5 h-3.5" />
            <span>{property.views || 0} views</span>
          </div>
        </div>

        {/* Landlord Admin Actions */}
        {showActions && (onEdit || onDelete) && (
          <div className="flex items-center space-x-2 pt-3 mt-auto border-t border-slate-100 dark:border-slate-800/60">
            {onEdit && (
              <button
                onClick={() => onEdit(property)}
                className="flex-1 flex items-center justify-center space-x-1 py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-primary-500/50 hover:text-primary-600 dark:hover:text-primary-400 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(property.id)}
                className="flex items-center justify-center p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-red-500/50 hover:bg-red-50 dark:hover:bg-red-950/20 text-slate-500 hover:text-red-600 dark:hover:text-red-400 transition-all cursor-pointer"
                title="Delete Listing"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>

    </div>
  );
};
export default PropertyCard;
