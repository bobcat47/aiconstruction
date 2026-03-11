import { MapPin, Maximize2, DollarSign, ShoppingCart } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

interface LandCardProps {
  land: {
    id: number;
    title: string;
    location: string;
    size: string;
    price: number;
    currency?: string;
    zoning: string;
    status: string;
    image_url?: string;
    description?: string;
  };
}

export default function LandCard({ land }: LandCardProps) {
  const navigate = useNavigate();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available":
        return "bg-green-500/20 text-green-400 border-green-500/30";
      case "pending":
        return "bg-orange-500/20 text-orange-400 border-orange-500/30";
      case "sold":
        return "bg-red-500/20 text-red-400 border-red-500/30";
      default:
        return "bg-slate-500/20 text-slate-400 border-slate-500/30";
    }
  };

  const currencySymbol = land.currency || "$";

  return (
    <Card className="border-slate-700 bg-slate-800/50 backdrop-blur hover:border-purple-500/50 transition-all group">
      <CardHeader className="p-0">
        {land.image_url && (
          <div className="relative h-48 overflow-hidden rounded-t-lg">
            <img
              src={land.image_url}
              alt={land.title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            />
            <div className="absolute top-3 right-3">
              <Badge className={getStatusColor(land.status)}>{land.status}</Badge>
            </div>
          </div>
        )}
      </CardHeader>
      <CardContent className="p-6">
        <CardTitle className="text-white text-xl mb-2 line-clamp-2">{land.title}</CardTitle>
        <CardDescription className="text-slate-400 flex items-center gap-2 mb-4">
          <MapPin className="h-4 w-4" />
          {land.location}
        </CardDescription>

        <div className="space-y-3 mb-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-400 flex items-center gap-2">
              <Maximize2 className="h-4 w-4" />
              Size
            </span>
            <span className="text-white font-medium">{land.size}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-400">Zoning</span>
            <Badge variant="outline" className="border-slate-600 text-slate-300">
              {land.zoning}
            </Badge>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-slate-700">
            <span className="text-slate-400 flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Price
            </span>
            <span className="text-2xl font-bold text-white">
              {currencySymbol}
              {land.price.toLocaleString()}
            </span>
          </div>
        </div>

        {land.description && (
          <p className="text-slate-400 text-sm mb-4 line-clamp-2">{land.description}</p>
        )}

        {land.status === "available" && (
          <Button
            className="w-full bg-purple-500 hover:bg-purple-600"
            onClick={() => navigate(`/purchase-land/${land.id}`)}
          >
            <ShoppingCart className="mr-2 h-4 w-4" />
            Purchase Land
          </Button>
        )}
      </CardContent>
    </Card>
  );
}