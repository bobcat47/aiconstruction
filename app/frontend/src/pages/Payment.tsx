import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Copy, CheckCircle, ArrowLeft, Loader2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { createClient } from "@metagptx/web-sdk";

const client = createClient();

export default function Payment() {
  const location = useLocation();
  const navigate = useNavigate();
  const { planId, paymentType, cryptoType, verificationType, reason, documents } = location.state || {};

  const [paymentData, setPaymentData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [transactionHash, setTransactionHash] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!paymentType) {
      navigate("/pricing");
      return;
    }
    createPayment();
  }, []);

  const createPayment = async () => {
    try {
      setLoading(true);
      const response = await client.apiCall.invoke({
        url: "/api/v1/crypto/create-payment",
        method: "POST",
        data: {
          plan_id: planId,
          verification_type: verificationType,
          payment_type: paymentType,
          crypto_type: cryptoType || "monero",
        },
      });

      setPaymentData(response.data);
    } catch (error: any) {
      console.error("Payment creation error:", error);
      const errorMsg = error?.data?.detail || error?.response?.data?.detail || error?.message || "Failed to create payment";
      toast.error(errorMsg);
      navigate("/pricing");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleVerifyPayment = async () => {
    if (!transactionHash.trim()) {
      toast.error("Please enter a transaction hash");
      return;
    }

    try {
      setVerifying(true);
      const response = await client.apiCall.invoke({
        url: "/api/v1/crypto/verify-payment",
        method: "POST",
        data: {
          payment_id: paymentData.payment_id,
          transaction_hash: transactionHash,
        },
      });

      if (response.data.confirmed) {
        toast.success("Payment verified successfully!");
        setTimeout(() => {
          if (paymentType === "subscription") {
            navigate("/agent-dashboard");
          } else {
            navigate("/verification");
          }
        }, 2000);
      } else {
        toast.error("Payment verification failed. Please check your transaction hash.");
      }
    } catch (error: any) {
      console.error("Payment verification error:", error);
      const errorMsg = error?.data?.detail || error?.response?.data?.detail || error?.message || "Failed to verify payment";
      toast.error(errorMsg);
    } finally {
      setVerifying(false);
    }
  };

  const getCryptoName = (symbol: string) => {
    const names: { [key: string]: string } = {
      XMR: "Monero",
      ETH: "Ethereum",
      SOL: "Solana",
    };
    return names[symbol] || symbol;
  };

  const getCryptoExplorer = (symbol: string, txHash: string) => {
    const explorers: { [key: string]: string } = {
      XMR: `https://xmrchain.net/search?value=${txHash}`,
      ETH: `https://etherscan.io/tx/${txHash}`,
      SOL: `https://solscan.io/tx/${txHash}`,
    };
    return explorers[symbol];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 text-orange-400 animate-spin mx-auto mb-4" />
          <p className="text-slate-300">Creating payment...</p>
        </div>
      </div>
    );
  }

  if (!paymentData) {
    return null;
  }

  const cryptoName = getCryptoName(paymentData.crypto_symbol);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-12 px-4">
      <div className="container mx-auto max-w-2xl">
        <Button
          variant="ghost"
          className="mb-6 text-slate-300 hover:text-white"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
          <CardHeader>
            <div className="flex items-center justify-between mb-2">
              <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30">
                {cryptoName} Payment
              </Badge>
              <Badge variant="outline" className="border-slate-600 text-slate-300">
                {paymentType === "subscription" ? "Subscription" : "Verification"}
              </Badge>
            </div>
            <CardTitle className="text-3xl text-white">Complete Your Payment</CardTitle>
            <CardDescription className="text-slate-400">
              Send {cryptoName} to the address below to complete your purchase
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Payment Amount */}
            <div className="bg-slate-900/50 rounded-lg p-6 border border-slate-700">
              <div className="text-center">
                <div className="text-sm text-slate-400 mb-2">Amount to Send</div>
                <div className="text-4xl font-bold text-white mb-2">
                  {paymentData.amount_crypto} {paymentData.crypto_symbol}
                </div>
                <div className="text-slate-400">≈ ${paymentData.amount_usd} USD</div>
              </div>
            </div>

            {/* Wallet Address */}
            <div className="space-y-2">
              <Label className="text-slate-300">{cryptoName} Wallet Address</Label>
              <div className="flex gap-2">
                <Input
                  value={paymentData.wallet_address}
                  readOnly
                  className="bg-slate-900/50 border-slate-700 text-white font-mono text-sm"
                />
                <Button
                  variant="outline"
                  size="icon"
                  className="border-slate-700 hover:bg-slate-700"
                  onClick={() => copyToClipboard(paymentData.wallet_address)}
                >
                  {copied ? (
                    <CheckCircle className="h-4 w-4 text-green-400" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            {/* QR Code */}
            <div className="bg-white p-4 rounded-lg">
              <div className="text-center">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
                    paymentData.qr_code_url
                  )}`}
                  alt="Payment QR Code"
                  className="mx-auto"
                />
                <p className="text-sm text-slate-600 mt-2">Scan with your {cryptoName} wallet</p>
              </div>
            </div>

            {/* Payment Instructions */}
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
              <h3 className="text-blue-400 font-semibold mb-3">Payment Instructions</h3>
              <ol className="space-y-2 text-sm text-slate-300">
                <li className="flex gap-2">
                  <span className="font-semibold text-blue-400">1.</span>
                  <span>Open your {cryptoName} wallet (e.g., {
                    paymentData.crypto_symbol === "XMR" ? "Cake Wallet, Monerujo" :
                    paymentData.crypto_symbol === "ETH" ? "MetaMask, Trust Wallet" :
                    "Phantom, Solflare"
                  })</span>
                </li>
                <li className="flex gap-2">
                  <span className="font-semibold text-blue-400">2.</span>
                  <span>Send exactly {paymentData.amount_crypto} {paymentData.crypto_symbol} to the address above</span>
                </li>
                <li className="flex gap-2">
                  <span className="font-semibold text-blue-400">3.</span>
                  <span>Copy your transaction hash from your wallet</span>
                </li>
                <li className="flex gap-2">
                  <span className="font-semibold text-blue-400">4.</span>
                  <span>Paste the transaction hash below to verify payment</span>
                </li>
              </ol>
            </div>

            {/* Transaction Hash Input */}
            <div className="space-y-2">
              <Label className="text-slate-300">Transaction Hash</Label>
              <Input
                placeholder="Enter your transaction hash here..."
                value={transactionHash}
                onChange={(e) => setTransactionHash(e.target.value)}
                className="bg-slate-900/50 border-slate-700 text-white"
              />
              {transactionHash && (
                <a
                  href={getCryptoExplorer(paymentData.crypto_symbol, transactionHash)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1"
                >
                  View on blockchain explorer
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>

            {/* Verify Button */}
            <Button
              className="w-full bg-orange-500 hover:bg-orange-600 text-white"
              size="lg"
              onClick={handleVerifyPayment}
              disabled={verifying || !transactionHash.trim()}
            >
              {verifying ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Verifying Payment...
                </>
              ) : (
                "Verify Payment"
              )}
            </Button>

            {/* Expiration Notice */}
            <div className="text-center text-sm text-slate-400">
              <p>Payment expires: {new Date(paymentData.expires_at).toLocaleString()}</p>
              <p className="mt-1">Please complete payment within 24 hours</p>
            </div>

            {/* Security Notice */}
            <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
              <p className="text-xs text-slate-400 text-center">
                🔒 Your payment is secure and private. We never store your wallet information.
                {paymentData.crypto_symbol === "XMR" && " Monero transactions are completely untraceable."}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}