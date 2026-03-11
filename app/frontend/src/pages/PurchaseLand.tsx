import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { MapPin, DollarSign, Loader2, ArrowLeft, CheckCircle, Maximize2, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import Navbar from "@/components/Navbar";
import CurrencySelector from "@/components/CurrencySelector";
import { createClient } from "@metagptx/web-sdk";
import { toast } from "sonner";

const client = createClient();

export default function PurchaseLand() {
  const { landId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [land, setLand] = useState<any>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [currency, setCurrency] = useState("USD");
  const [cryptoType, setCryptoType] = useState("monero");
  const [transactionId, setTransactionId] = useState("");
  const [exchangeRates, setExchangeRates] = useState({
    usd_to_gbp: 0.79,
    usd_to_eur: 0.92,
    gbp_to_usd: 1.27,
    eur_to_usd: 1.09,
  });
  const [cryptoPrices, setCryptoPrices] = useState({
    xmr_usd: 161.0,
    eth_usd: 2600.0,
    sol_usd: 140.0,
  });

  useEffect(() => {
    checkAuth();
    fetchExchangeRates();
    fetchCryptoPrices();
  }, []);

  useEffect(() => {
    if (currentUser && landId) {
      fetchLandDetails();
    }
  }, [currentUser, landId]);

  const checkAuth = async () => {
    try {
      const user = await client.auth.me();
      if (!user.data) {
        toast.error("Please log in to purchase land");
        navigate("/login");
        return;
      }
      setCurrentUser(user.data);
    } catch (error) {
      console.error("Auth error:", error);
      navigate("/login");
    }
  };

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

  const fetchCryptoPrices = async () => {
    try {
      const response = await client.apiCall.invoke({
        url: "/api/v1/crypto/crypto-prices",
        method: "GET",
      });
      setCryptoPrices(response.data);
    } catch (error) {
      console.error("Failed to fetch crypto prices:", error);
    }
  };

  const fetchLandDetails = async () => {
    try {
      setLoading(true);
      const response = await client.entities.land_parcels.get({
        id: landId!,
      });
      setLand(response.data);
    } catch (error: any) {
      console.error("Failed to fetch land:", error);
      toast.error("Failed to load land details");
      navigate("/land-acquisition");
    } finally {
      setLoading(false);
    }
  };

  const convertPrice = (usdPrice: number) => {
    if (currency === "GBP") {
      return (usdPrice * exchangeRates.usd_to_gbp).toFixed(2);
    } else if (currency === "EUR") {
      return (usdPrice * exchangeRates.usd_to_eur).toFixed(2);
    }
    return usdPrice.toFixed(2);
  };

  const getCurrencySymbol = () => {
    if (currency === "GBP") return "£";
    if (currency === "EUR") return "€";
    return "$";
  };

  const calculateCryptoAmount = (localPrice: number, cryptoPrice: number) => {
    let usdPrice = localPrice;
    if (currency === "GBP") {
      usdPrice = localPrice * exchangeRates.gbp_to_usd;
    } else if (currency === "EUR") {
      usdPrice = localPrice * exchangeRates.eur_to_usd;
    }
    return (usdPrice / cryptoPrice).toFixed(6);
  };

  const getCryptoAddress = () => {
    const addresses = {
      monero: "48Zh9qC7YYrYgDLnK3KmNbJKmXbfNvzZPJQKLbqRMB6VDmZxUvVBQxKfUqFBkJhHqJ9YqJLFKqJLFKqJLFKqJLFKqJLFKqJLF",
      ethereum: "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb1",
      solana: "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU",
    };
    return addresses[cryptoType as keyof typeof addresses];
  };

  const handlePurchase = async () => {
    if (!transactionId.trim()) {
      toast.error("Please enter the transaction ID");
      return;
    }

    try {
      setPurchasing(true);

      const localPrice = parseFloat(convertPrice(land.price));

      // Create purchase record
      await client.entities.land_purchases.create({
        data: {
          land_parcel_id: parseInt(landId!),
          purchase_price: localPrice,
          currency: currency,
          payment_method: cryptoType,
          transaction_id: transactionId,
          status: "pending",
          purchase_date: new Date().toISOString().replace("T", " ").substring(0, 19),
          created_at: new Date().toISOString().replace("T", " ").substring(0, 19),
        },
      });

      // Update land status to pending
      await client.entities.land_parcels.update({
        id: landId!,
        data: {
          status: "pending",
        },
      });

      toast.success("Purchase request submitted! Our team will verify the transaction.");
      navigate("/agent-dashboard");
    } catch (error: any) {
      console.error("Purchase error:", error);
      toast.error("Failed to submit purchase request");
    } finally {
      setPurchasing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <Navbar />
        <div className="flex items-center justify-center h-screen">
          <Loader2 className="h-12 w-12 text-orange-400 animate-spin" />
        </div>
      </div>
    );
  }

  if (!land) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <Navbar />
        <div className="container mx-auto px-4 pt-32">
          <p className="text-white text-center">Land parcel not found</p>
        </div>
      </div>
    );
  }

  const localPrice = parseFloat(convertPrice(land.price));
  const cryptoAmount = calculateCryptoAmount(
    localPrice,
    cryptoType === "monero" ? cryptoPrices.xmr_usd : cryptoType === "ethereum" ? cryptoPrices.eth_usd : cryptoPrices.sol_usd
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Navbar />

      <div className="container mx-auto px-4 pt-24 pb-20">
        <Button
          variant="ghost"
          className="mb-6 text-slate-300 hover:text-white"
          onClick={() => navigate("/land-acquisition")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Land Listings
        </Button>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Land Details */}
          <div>
            <Card className="border-slate-700 bg-slate-800/50 backdrop-blur mb-6">
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
                    Land Purchase
                  </Badge>
                  <CurrencySelector value={currency} onChange={setCurrency} />
                </div>
                <CardTitle className="text-white text-3xl">{land.title}</CardTitle>
                <CardDescription className="text-slate-400 flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  {land.location}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {land.image_url && (
                  <img
                    src={land.image_url}
                    alt={land.title}
                    className="w-full h-64 object-cover rounded-lg mb-6"
                  />
                )}

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-slate-900/50 rounded-lg">
                    <span className="text-slate-400">Price</span>
                    <span className="text-2xl font-bold text-white">
                      {getCurrencySymbol()}
                      {localPrice.toLocaleString()}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-900/50 rounded-lg">
                      <div className="flex items-center gap-2 text-slate-400 mb-1">
                        <Maximize2 className="h-4 w-4" />
                        <span className="text-sm">Size</span>
                      </div>
                      <p className="text-white font-semibold">{land.size}</p>
                    </div>
                    <div className="p-4 bg-slate-900/50 rounded-lg">
                      <div className="flex items-center gap-2 text-slate-400 mb-1">
                        <Zap className="h-4 w-4" />
                        <span className="text-sm">Zoning</span>
                      </div>
                      <p className="text-white font-semibold">{land.zoning}</p>
                    </div>
                  </div>

                  {land.description && (
                    <div className="p-4 bg-slate-900/50 rounded-lg">
                      <h3 className="text-white font-semibold mb-2">Description</h3>
                      <p className="text-slate-300 text-sm">{land.description}</p>
                    </div>
                  )}

                  {land.utilities && (
                    <div className="p-4 bg-slate-900/50 rounded-lg">
                      <h3 className="text-white font-semibold mb-2">Utilities</h3>
                      <p className="text-slate-300 text-sm">{land.utilities}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Payment Section */}
          <div>
            <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
              <CardHeader>
                <CardTitle className="text-white text-2xl">Complete Purchase</CardTitle>
                <CardDescription className="text-slate-400">
                  Pay with cryptocurrency for enhanced privacy
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Cryptocurrency Selection */}
                <div>
                  <Label className="text-white mb-3 block">Select Cryptocurrency</Label>
                  <Tabs value={cryptoType} onValueChange={setCryptoType}>
                    <TabsList className="grid w-full grid-cols-3 bg-slate-900/50">
                      <TabsTrigger value="monero">Monero</TabsTrigger>
                      <TabsTrigger value="ethereum">Ethereum</TabsTrigger>
                      <TabsTrigger value="solana">Solana</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>

                {/* Amount to Pay */}
                <div className="p-6 bg-gradient-to-br from-purple-500/10 to-orange-500/10 rounded-lg border border-purple-500/30">
                  <p className="text-slate-400 text-sm mb-2">Amount to Pay</p>
                  <p className="text-3xl font-bold text-white mb-1">
                    {cryptoAmount} {cryptoType === "monero" ? "XMR" : cryptoType === "ethereum" ? "ETH" : "SOL"}
                  </p>
                  <p className="text-slate-400 text-sm">
                    ≈ {getCurrencySymbol()}
                    {localPrice.toLocaleString()} {currency}
                  </p>
                </div>

                {/* Payment Instructions */}
                <div className="space-y-4">
                  <div className="p-4 bg-slate-900/50 rounded-lg">
                    <h3 className="text-white font-semibold mb-2 flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-400" />
                      Step 1: Send Payment
                    </h3>
                    <p className="text-slate-300 text-sm mb-3">
                      Send exactly <span className="font-bold text-white">{cryptoAmount} {cryptoType === "monero" ? "XMR" : cryptoType === "ethereum" ? "ETH" : "SOL"}</span> to the address below:
                    </p>
                    <div className="p-3 bg-slate-800 rounded border border-slate-700">
                      <p className="text-orange-400 text-xs font-mono break-all">{getCryptoAddress()}</p>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-900/50 rounded-lg">
                    <h3 className="text-white font-semibold mb-2 flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-400" />
                      Step 2: Enter Transaction ID
                    </h3>
                    <p className="text-slate-300 text-sm mb-3">
                      After sending the payment, paste your transaction ID below:
                    </p>
                    <Input
                      placeholder="Enter transaction ID / hash"
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      className="bg-slate-800 border-slate-700 text-white"
                    />
                  </div>
                </div>

                {/* Important Notes */}
                <div className="p-4 bg-orange-500/10 border border-orange-500/30 rounded-lg">
                  <h3 className="text-orange-400 font-semibold mb-2">Important Notes</h3>
                  <ul className="text-slate-300 text-sm space-y-1">
                    <li>• Send the exact amount to avoid delays</li>
                    <li>• Transaction verification may take 10-30 minutes</li>
                    <li>• You'll receive confirmation via email</li>
                    <li>• Land status will update to "pending" until verified</li>
                  </ul>
                </div>

                {/* Submit Button */}
                <Button
                  onClick={handlePurchase}
                  disabled={purchasing || !transactionId.trim()}
                  className="w-full bg-purple-500 hover:bg-purple-600 h-12 text-lg"
                >
                  {purchasing ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <DollarSign className="mr-2 h-5 w-5" />
                      Confirm Purchase
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}