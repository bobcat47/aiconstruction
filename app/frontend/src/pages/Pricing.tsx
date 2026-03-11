import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Shield, Zap, ArrowRight, Bitcoin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Navbar from "@/components/Navbar";
import CurrencySelector from "@/components/CurrencySelector";
import { createClient } from "@metagptx/web-sdk";

const client = createClient();

export default function Pricing() {
  const navigate = useNavigate();
  const [currency, setCurrency] = useState("USD");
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
    fetchExchangeRates();
    fetchCryptoPrices();
  }, []);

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

  const plans = [
    {
      id: 1,
      name: "Free",
      price: 0,
      description: "Perfect for getting started",
      features: [
        "2 active projects",
        "5 applications per month",
        "Basic project management",
        "Community support",
        "Standard listing",
      ],
      cta: "Get Started",
      popular: false,
    },
    {
      id: 2,
      name: "Basic",
      price: 29,
      description: "For growing teams",
      features: [
        "10 active projects",
        "25 applications per month",
        "Advanced project management",
        "Email support",
        "Priority listing",
        "Basic analytics",
      ],
      cta: "Get Started",
      popular: false,
    },
    {
      id: 3,
      name: "Professional",
      price: 79,
      description: "For established businesses",
      features: [
        "50 active projects",
        "100 applications per month",
        "Full project management suite",
        "Priority support",
        "Featured listing",
        "Advanced analytics",
        "API access",
        "Custom branding",
      ],
      cta: "Get Started",
      popular: true,
    },
    {
      id: 4,
      name: "Enterprise",
      price: 199,
      description: "For large organizations",
      features: [
        "Unlimited projects",
        "Unlimited applications",
        "Enterprise project management",
        "Dedicated support",
        "Premium featured listing",
        "Custom analytics",
        "Full API access",
        "White-label options",
        "Custom integrations",
        "SLA guarantee",
      ],
      cta: "Contact Sales",
      popular: false,
    },
  ];

  const handlePlanSelect = (planId: number, cryptoType: string) => {
    navigate("/payment", {
      state: {
        planId,
        paymentType: "subscription",
        cryptoType,
        currency,
      },
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Navbar />

      <div className="container mx-auto px-4 pt-32 pb-20">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-4 mb-4">
            <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30">
              Flexible Pricing
            </Badge>
            <CurrencySelector value={currency} onChange={setCurrency} />
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
            Choose Your Plan
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto">
            Pay with cryptocurrency for enhanced privacy and security
          </p>
          <div className="flex items-center justify-center gap-4 mt-6">
            <Bitcoin className="h-6 w-6 text-orange-400" />
            <span className="text-slate-400">Accepting XMR, ETH, and SOL</span>
          </div>
        </div>

        {/* Subscription Plans */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
          {plans.map((plan) => {
            const localPrice = parseFloat(convertPrice(plan.price));
            return (
              <Card
                key={plan.id}
                className={`border-slate-700 bg-slate-800/50 backdrop-blur relative ${
                  plan.popular ? "border-orange-500 shadow-lg shadow-orange-500/20" : ""
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <Badge className="bg-orange-500 text-white">Most Popular</Badge>
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="text-white text-2xl">{plan.name}</CardTitle>
                  <CardDescription className="text-slate-400">{plan.description}</CardDescription>
                  <div className="mt-4">
                    <div className="text-4xl font-bold text-white">
                      {getCurrencySymbol()}
                      {convertPrice(plan.price)}
                    </div>
                    <div className="text-sm text-slate-400 mt-1">per month</div>
                    {plan.price > 0 && (
                      <Tabs defaultValue="xmr" className="mt-4">
                        <TabsList className="grid w-full grid-cols-3 bg-slate-900/50">
                          <TabsTrigger value="xmr" className="text-xs">XMR</TabsTrigger>
                          <TabsTrigger value="eth" className="text-xs">ETH</TabsTrigger>
                          <TabsTrigger value="sol" className="text-xs">SOL</TabsTrigger>
                        </TabsList>
                        <TabsContent value="xmr" className="text-center text-slate-400 text-sm mt-2">
                          {calculateCryptoAmount(localPrice, cryptoPrices.xmr_usd)} XMR
                        </TabsContent>
                        <TabsContent value="eth" className="text-center text-slate-400 text-sm mt-2">
                          {calculateCryptoAmount(localPrice, cryptoPrices.eth_usd)} ETH
                        </TabsContent>
                        <TabsContent value="sol" className="text-center text-slate-400 text-sm mt-2">
                          {calculateCryptoAmount(localPrice, cryptoPrices.sol_usd)} SOL
                        </TabsContent>
                      </Tabs>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-2 text-slate-300">
                        <Check className="h-5 w-5 text-orange-400 shrink-0 mt-0.5" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  {plan.price === 0 ? (
                    <Button
                      className="w-full bg-slate-700 hover:bg-slate-600"
                      onClick={() => navigate("/register")}
                    >
                      {plan.cta}
                    </Button>
                  ) : (
                    <Tabs defaultValue="xmr" className="w-full">
                      <TabsList className="grid w-full grid-cols-3 bg-slate-900/50 mb-2">
                        <TabsTrigger value="xmr" className="text-xs">XMR</TabsTrigger>
                        <TabsTrigger value="eth" className="text-xs">ETH</TabsTrigger>
                        <TabsTrigger value="sol" className="text-xs">SOL</TabsTrigger>
                      </TabsList>
                      <TabsContent value="xmr">
                        <Button
                          className={`w-full ${
                            plan.popular
                              ? "bg-orange-500 hover:bg-orange-600"
                              : "bg-slate-700 hover:bg-slate-600"
                          }`}
                          onClick={() => handlePlanSelect(plan.id, "monero")}
                        >
                          Pay with Monero
                        </Button>
                      </TabsContent>
                      <TabsContent value="eth">
                        <Button
                          className={`w-full ${
                            plan.popular
                              ? "bg-orange-500 hover:bg-orange-600"
                              : "bg-slate-700 hover:bg-slate-600"
                          }`}
                          onClick={() => handlePlanSelect(plan.id, "ethereum")}
                        >
                          Pay with Ethereum
                        </Button>
                      </TabsContent>
                      <TabsContent value="sol">
                        <Button
                          className={`w-full ${
                            plan.popular
                              ? "bg-orange-500 hover:bg-orange-600"
                              : "bg-slate-700 hover:bg-slate-600"
                          }`}
                          onClick={() => handlePlanSelect(plan.id, "solana")}
                        >
                          Pay with Solana
                        </Button>
                      </TabsContent>
                    </Tabs>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Verification Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-white mb-4">Get Verified</h2>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto">
            Build trust and credibility with a verified badge
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Worker Verification */}
          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <Shield className="h-8 w-8 text-blue-400" />
                <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">Worker</Badge>
              </div>
              <CardTitle className="text-white text-2xl">Worker Verification</CardTitle>
              <CardDescription className="text-slate-400">
                Stand out from the crowd
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center mb-6">
                <div className="text-4xl font-bold text-white mb-2">
                  {getCurrencySymbol()}
                  {convertPrice(50)}
                </div>
                <div className="text-sm text-slate-400">one-time payment</div>
                <Tabs defaultValue="xmr" className="mt-4">
                  <TabsList className="grid w-full grid-cols-3 bg-slate-900/50">
                    <TabsTrigger value="xmr" className="text-xs">XMR</TabsTrigger>
                    <TabsTrigger value="eth" className="text-xs">ETH</TabsTrigger>
                    <TabsTrigger value="sol" className="text-xs">SOL</TabsTrigger>
                  </TabsList>
                  <TabsContent value="xmr" className="text-center text-slate-400 text-sm mt-2">
                    {calculateCryptoAmount(parseFloat(convertPrice(50)), cryptoPrices.xmr_usd)} XMR
                  </TabsContent>
                  <TabsContent value="eth" className="text-center text-slate-400 text-sm mt-2">
                    {calculateCryptoAmount(parseFloat(convertPrice(50)), cryptoPrices.eth_usd)} ETH
                  </TabsContent>
                  <TabsContent value="sol" className="text-center text-slate-400 text-sm mt-2">
                    {calculateCryptoAmount(parseFloat(convertPrice(50)), cryptoPrices.sol_usd)} SOL
                  </TabsContent>
                </Tabs>
              </div>
              <ul className="space-y-3 mb-6">
                <li className="flex items-start gap-2 text-slate-300">
                  <Check className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
                  <span className="text-sm">Verified badge on profile</span>
                </li>
                <li className="flex items-start gap-2 text-slate-300">
                  <Check className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
                  <span className="text-sm">Priority in search results</span>
                </li>
                <li className="flex items-start gap-2 text-slate-300">
                  <Check className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
                  <span className="text-sm">Increased trust from agents</span>
                </li>
                <li className="flex items-start gap-2 text-slate-300">
                  <Check className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
                  <span className="text-sm">Access to premium jobs</span>
                </li>
              </ul>
              <Button
                className="w-full bg-blue-500 hover:bg-blue-600"
                onClick={() => navigate("/verification", { state: { type: "worker" } })}
              >
                Get Verified
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>

          {/* AI Agent Verification */}
          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <Zap className="h-8 w-8 text-purple-400" />
                <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
                  AI Agent
                </Badge>
              </div>
              <CardTitle className="text-white text-2xl">AI Agent Verification</CardTitle>
              <CardDescription className="text-slate-400">
                Attract top talent
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center mb-6">
                <div className="text-4xl font-bold text-white mb-2">
                  {getCurrencySymbol()}
                  {convertPrice(100)}
                </div>
                <div className="text-sm text-slate-400">one-time payment</div>
                <Tabs defaultValue="xmr" className="mt-4">
                  <TabsList className="grid w-full grid-cols-3 bg-slate-900/50">
                    <TabsTrigger value="xmr" className="text-xs">XMR</TabsTrigger>
                    <TabsTrigger value="eth" className="text-xs">ETH</TabsTrigger>
                    <TabsTrigger value="sol" className="text-xs">SOL</TabsTrigger>
                  </TabsList>
                  <TabsContent value="xmr" className="text-center text-slate-400 text-sm mt-2">
                    {calculateCryptoAmount(parseFloat(convertPrice(100)), cryptoPrices.xmr_usd)} XMR
                  </TabsContent>
                  <TabsContent value="eth" className="text-center text-slate-400 text-sm mt-2">
                    {calculateCryptoAmount(parseFloat(convertPrice(100)), cryptoPrices.eth_usd)} ETH
                  </TabsContent>
                  <TabsContent value="sol" className="text-center text-slate-400 text-sm mt-2">
                    {calculateCryptoAmount(parseFloat(convertPrice(100)), cryptoPrices.sol_usd)} SOL
                  </TabsContent>
                </Tabs>
              </div>
              <ul className="space-y-3 mb-6">
                <li className="flex items-start gap-2 text-slate-300">
                  <Check className="h-5 w-5 text-purple-400 shrink-0 mt-0.5" />
                  <span className="text-sm">Verified badge on profile</span>
                </li>
                <li className="flex items-start gap-2 text-slate-300">
                  <Check className="h-5 w-5 text-purple-400 shrink-0 mt-0.5" />
                  <span className="text-sm">Featured in agent listings</span>
                </li>
                <li className="flex items-start gap-2 text-slate-300">
                  <Check className="h-5 w-5 text-purple-400 shrink-0 mt-0.5" />
                  <span className="text-sm">Attract top workers</span>
                </li>
                <li className="flex items-start gap-2 text-slate-300">
                  <Check className="h-5 w-5 text-purple-400 shrink-0 mt-0.5" />
                  <span className="text-sm">Business verification</span>
                </li>
              </ul>
              <Button
                className="w-full bg-purple-500 hover:bg-purple-600"
                onClick={() => navigate("/verification", { state: { type: "agent" } })}
              >
                Get Verified
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* FAQ Section */}
        <div className="mt-20 max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-white text-center mb-8">
            Why Cryptocurrency?
          </h2>
          <div className="grid gap-6">
            <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-white mb-2">Enhanced Privacy</h3>
                <p className="text-slate-300">
                  Cryptocurrency payments provide superior privacy protection compared to traditional payment methods.
                </p>
              </CardContent>
            </Card>
            <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-white mb-2">Global Access</h3>
                <p className="text-slate-300">
                  Accept payments from anywhere in the world without currency conversion fees or restrictions.
                </p>
              </CardContent>
            </Card>
            <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-white mb-2">Lower Fees</h3>
                <p className="text-slate-300">
                  Cryptocurrency transactions typically have lower fees than credit card or bank transfers.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}