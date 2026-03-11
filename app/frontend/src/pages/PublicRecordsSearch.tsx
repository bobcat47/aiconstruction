import { useState, useEffect } from "react";
import { Search, MapPin, DollarSign, Loader2, FileText, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Navbar from "@/components/Navbar";
import { createClient } from "@metagptx/web-sdk";
import { toast } from "sonner";

const client = createClient();

const US_STATES = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA",
  "HI", "ID", "IL", "IN", "IA", "KS", "KY", "LA", "ME", "MD",
  "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ",
  "NM", "NY", "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC",
  "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV", "WI", "WY"
];

export default function PublicRecordsSearch() {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchParams, setSearchParams] = useState({
    county: "",
    state: "",
    parcel_id: "",
    tax_status: "all",
  });

  const handleSearch = async () => {
    if (!searchParams.state) {
      toast.error("Please select a state");
      return;
    }

    try {
      setLoading(true);
      const query: any = { state: searchParams.state };
      
      if (searchParams.county) {
        query.county = searchParams.county;
      }
      if (searchParams.parcel_id) {
        query.parcel_id = searchParams.parcel_id;
      }
      if (searchParams.tax_status !== "all") {
        query.tax_status = searchParams.tax_status;
      }

      const response = await client.entities.public_records.queryAll({
        query,
        sort: "-last_updated",
        limit: 50,
      });

      setRecords(response.data.items || []);
      
      if (response.data.items.length === 0) {
        toast.info("No records found matching your criteria");
      }
    } catch (error: any) {
      console.error("Search error:", error);
      toast.error("Failed to search public records");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Navbar />

      <div className="container mx-auto px-4 pt-32 pb-20">
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-blue-500/20 text-blue-400 border-blue-500/30">
            Public Records
          </Badge>
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
            Property Records Search
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto">
            Search county assessor data, tax liens, and foreclosure listings
          </p>
        </div>

        {/* Search Form */}
        <Card className="border-slate-700 bg-slate-800/50 backdrop-blur mb-8">
          <CardHeader>
            <CardTitle className="text-white">Search Criteria</CardTitle>
            <CardDescription className="text-slate-400">
              Enter property details to search public records
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-4 gap-4 mb-4">
              <div className="space-y-2">
                <Label className="text-white">State <span className="text-red-400">*</span></Label>
                <Select
                  value={searchParams.state}
                  onValueChange={(value) => setSearchParams((prev) => ({ ...prev, state: value }))}
                >
                  <SelectTrigger className="bg-slate-900/50 border-slate-700 text-white">
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700 max-h-[200px]">
                    {US_STATES.map((state) => (
                      <SelectItem key={state} value={state} className="text-white hover:bg-slate-700">
                        {state}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-white">County</Label>
                <Input
                  placeholder="e.g., Los Angeles"
                  value={searchParams.county}
                  onChange={(e) => setSearchParams((prev) => ({ ...prev, county: e.target.value }))}
                  className="bg-slate-900/50 border-slate-700 text-white"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-white">Parcel ID</Label>
                <Input
                  placeholder="e.g., 123-456-789"
                  value={searchParams.parcel_id}
                  onChange={(e) => setSearchParams((prev) => ({ ...prev, parcel_id: e.target.value }))}
                  className="bg-slate-900/50 border-slate-700 text-white"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-white">Tax Status</Label>
                <Select
                  value={searchParams.tax_status}
                  onValueChange={(value) => setSearchParams((prev) => ({ ...prev, tax_status: value }))}
                >
                  <SelectTrigger className="bg-slate-900/50 border-slate-700 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    <SelectItem value="all" className="text-white hover:bg-slate-700">All</SelectItem>
                    <SelectItem value="current" className="text-white hover:bg-slate-700">Current</SelectItem>
                    <SelectItem value="delinquent" className="text-white hover:bg-slate-700">Delinquent</SelectItem>
                    <SelectItem value="lien" className="text-white hover:bg-slate-700">Tax Lien</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button
              onClick={handleSearch}
              disabled={loading}
              className="w-full bg-blue-500 hover:bg-blue-600"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Searching...
                </>
              ) : (
                <>
                  <Search className="mr-2 h-4 w-4" />
                  Search Public Records
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Results */}
        {records.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-white mb-4">
              Search Results ({records.length})
            </h2>
            {records.map((record) => (
              <Card key={record.id} className="border-slate-700 bg-slate-800/50 backdrop-blur">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-semibold text-white mb-1">
                        Parcel ID: {record.parcel_id}
                      </h3>
                      <p className="text-slate-400 flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        {record.county}, {record.state}
                      </p>
                    </div>
                    <Badge
                      className={
                        record.tax_status === "current"
                          ? "bg-green-500/20 text-green-400 border-green-500/30"
                          : record.tax_status === "delinquent"
                          ? "bg-orange-500/20 text-orange-400 border-orange-500/30"
                          : "bg-red-500/20 text-red-400 border-red-500/30"
                      }
                    >
                      {record.tax_status}
                    </Badge>
                  </div>

                  <div className="grid md:grid-cols-4 gap-4 mb-4">
                    <div className="p-3 bg-slate-900/50 rounded-lg">
                      <p className="text-slate-400 text-sm mb-1">Owner</p>
                      <p className="text-white font-semibold">{record.owner_name || "N/A"}</p>
                    </div>
                    <div className="p-3 bg-slate-900/50 rounded-lg">
                      <p className="text-slate-400 text-sm mb-1">Assessed Value</p>
                      <p className="text-white font-semibold">
                        ${record.assessed_value?.toLocaleString() || "N/A"}
                      </p>
                    </div>
                    <div className="p-3 bg-slate-900/50 rounded-lg">
                      <p className="text-slate-400 text-sm mb-1">Acreage</p>
                      <p className="text-white font-semibold">{record.acreage || "N/A"}</p>
                    </div>
                    <div className="p-3 bg-slate-900/50 rounded-lg">
                      <p className="text-slate-400 text-sm mb-1">Zoning</p>
                      <p className="text-white font-semibold">{record.zoning || "N/A"}</p>
                    </div>
                  </div>

                  {record.last_sale_date && (
                    <div className="p-3 bg-slate-900/50 rounded-lg mb-4">
                      <p className="text-slate-400 text-sm mb-1">Last Sale</p>
                      <p className="text-white">
                        {new Date(record.last_sale_date).toLocaleDateString()} - $
                        {record.last_sale_price?.toLocaleString()}
                      </p>
                    </div>
                  )}

                  {record.foreclosure_status && (
                    <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg mb-4">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-red-400" />
                        <p className="text-red-400 font-semibold">
                          Foreclosure Status: {record.foreclosure_status}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-sm text-slate-400">
                    <span className="flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      Source: {record.data_source}
                    </span>
                    <span>Updated: {new Date(record.last_updated).toLocaleDateString()}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Info Section */}
        <div className="mt-16">
          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
            <CardHeader>
              <CardTitle className="text-white text-2xl">Public Records Data Sources</CardTitle>
              <CardDescription className="text-slate-400">
                Legal and compliant property information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">County Assessor Data</h3>
                  <p className="text-slate-300 text-sm">
                    Official property records including ownership, assessed values, and tax information.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">Tax Lien Databases</h3>
                  <p className="text-slate-300 text-sm">
                    Properties with delinquent taxes that may present investment opportunities.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">Foreclosure Listings</h3>
                  <p className="text-slate-300 text-sm">
                    Properties in foreclosure proceedings available through public records.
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