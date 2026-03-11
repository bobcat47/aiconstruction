import { useState, useEffect } from "react";
import { MapPin, Search, Filter, DollarSign, Maximize2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import LandCard from "@/components/LandCard";
import CurrencySelector from "@/components/CurrencySelector";
import { createClient } from "@metagptx/web-sdk";
import { toast } from "sonner";

const client = createClient();

export default function LandAcquisition() {
  const navigate = useNavigate();
  const [lands, setLands] = useState<any[]>([]);
  const [filteredLands, setFilteredLands] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [zoningFilter, setZoningFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currency, setCurrency] = useState("USD");
  const [exchangeRates, setExchangeRates] = useState({
    usd_to_gbp: 0.79,
    usd_to_eur: 0.92,
  });

  useEffect(() => {
    fetchLands();
    fetchExchangeRates();
  }, []);

  useEffect(() => {
    filterLands();
  }, [lands, searchTerm, zoningFilter, statusFilter]);

  const fetchExchangeRates = async () => {
    try {
      const response = await client.apiCall.invoke({
        url: "/api/v1/currency/exchange-rates",
        method: "GET",
      });
      setExchangeRates(response.data);
    } catch (error) {
      console.error("Failed to fetch exchange rates:", error);
    }
  };

  const fetchLands = async () => {
    try {
      setLoading(true);
      const response = await client.entities.land_parcels.queryAll({
        sort: "-created_at",
        limit: 50,
      });
      setLands(response.data.items || []);
    } catch (error: any) {
      console.error("Failed to fetch lands:", error);
      toast.error("Failed to load land parcels");
    } finally {
      setLoading(false);
    }
  };

  const filterLands = () => {
    let filtered = [...lands];

    if (searchTerm) {
      filtered = filtered.filter(
        (land) =>
          land.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          land.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
          land.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (zoningFilter !== "all") {
      filtered = filtered.filter((land) => land.zoning === zoningFilter);
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((land) => land.status === statusFilter);
    }

    setFilteredLands(filtered);
  };

  const convertPrice = (usdPrice: number) => {
    if (currency === "GBP") {
      return (usdPrice * exchangeRates.usd_to_gbp).toFixed(0);
    } else if (currency === "EUR") {
      return (usdPrice * exchangeRates.usd_to_eur).toFixed(0);
    }
    return usdPrice.toFixed(0);
  };

  const getCurrencySymbol = () => {
    if (currency === "GBP") return "£";
    if (currency === "EUR") return "€";
    return "$";
  };

  const uniqueZonings = Array.from(new Set(lands.map((land) => land.zoning)));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Navbar />

      <div className="container mx-auto px-4 pt-32 pb-20">
        {/* Header */}
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-purple-500/20 text-purple-400 border-purple-500/30">
            Land Acquisition
          </Badge>
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
            Find Your Perfect Location
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto mb-6">
            Browse premium development sites across London and the UK
          </p>
          <Button
            onClick={() => navigate("/post-land")}
            className="bg-purple-500 hover:bg-purple-600"
          >
            <Plus className="mr-2 h-4 w-4" />
            Post New Land
          </Button>
        </div>

        {/* Search and Filters */}
        <Card className="border-slate-700 bg-slate-800/50 backdrop-blur mb-8">
          <CardContent className="p-6">
            <div className="grid md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    placeholder="Search by location, title, or description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-slate-900/50 border-slate-700 text-white"
                  />
                </div>
              </div>

              <Select value={zoningFilter} onValueChange={setZoningFilter}>
                <SelectTrigger className="bg-slate-900/50 border-slate-700 text-white">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Zoning" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="all" className="text-white hover:bg-slate-700">
                    All Zoning
                  </SelectItem>
                  {uniqueZonings.map((zoning) => (
                    <SelectItem
                      key={zoning}
                      value={zoning}
                      className="text-white hover:bg-slate-700"
                    >
                      {zoning}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="flex gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="bg-slate-900/50 border-slate-700 text-white">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    <SelectItem value="all" className="text-white hover:bg-slate-700">
                      All Status
                    </SelectItem>
                    <SelectItem value="available" className="text-white hover:bg-slate-700">
                      Available
                    </SelectItem>
                    <SelectItem value="pending" className="text-white hover:bg-slate-700">
                      Pending
                    </SelectItem>
                    <SelectItem value="sold" className="text-white hover:bg-slate-700">
                      Sold
                    </SelectItem>
                  </SelectContent>
                </Select>

                <CurrencySelector value={currency} onChange={setCurrency} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-purple-500/20 rounded-lg">
                  <MapPin className="h-6 w-6 text-purple-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">{filteredLands.length}</p>
                  <p className="text-sm text-slate-400">Available Parcels</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-500/20 rounded-lg">
                  <Maximize2 className="h-6 w-6 text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">
                    {filteredLands.reduce((acc, land) => {
                      const size = parseFloat(land.size);
                      return acc + (isNaN(size) ? 0 : size);
                    }, 0).toFixed(1)}
                  </p>
                  <p className="text-sm text-slate-400">Total Acres</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-green-500/20 rounded-lg">
                  <DollarSign className="h-6 w-6 text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">
                    {getCurrencySymbol()}
                    {convertPrice(
                      filteredLands.reduce((acc, land) => acc + (land.price || 0), 0) /
                        (filteredLands.length || 1)
                    )}
                  </p>
                  <p className="text-sm text-slate-400">Avg. Price</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-orange-500/20 rounded-lg">
                  <Filter className="h-6 w-6 text-orange-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">{uniqueZonings.length}</p>
                  <p className="text-sm text-slate-400">Zoning Types</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Land Listings */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-slate-400">Loading land parcels...</p>
          </div>
        ) : filteredLands.length === 0 ? (
          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
            <CardContent className="p-12 text-center">
              <MapPin className="h-12 w-12 text-slate-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No Land Parcels Found</h3>
              <p className="text-slate-400">Try adjusting your search filters</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredLands.map((land) => (
              <LandCard
                key={land.id}
                land={{
                  ...land,
                  price: parseFloat(convertPrice(land.price)),
                  currency: getCurrencySymbol(),
                }}
              />
            ))}
          </div>
        )}

        {/* Info Section */}
        <div className="mt-16">
          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
            <CardHeader>
              <CardTitle className="text-white text-2xl">Why Choose UK Development Sites?</CardTitle>
              <CardDescription className="text-slate-400">
                Prime locations across London and the United Kingdom
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">Strategic Locations</h3>
                  <p className="text-slate-300 text-sm">
                    Premium sites in London's most sought-after areas including Westminster, Canary Wharf, and Kensington.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">Planning Approved</h3>
                  <p className="text-slate-300 text-sm">
                    Many sites come with existing planning permissions, reducing development timelines and risks.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">Infrastructure Ready</h3>
                  <p className="text-slate-300 text-sm">
                    Full utilities, transport connections, and modern infrastructure already in place.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}