import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Shield, Upload, ArrowLeft, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { createClient } from "@metagptx/web-sdk";

const client = createClient();

export default function Verification() {
  const location = useLocation();
  const navigate = useNavigate();
  const { type } = location.state || { type: "worker" };
  
  const [reason, setReason] = useState("");
  const [documents, setDocuments] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<any>(null);

  useEffect(() => {
    checkVerificationStatus();
  }, []);

  const checkVerificationStatus = async () => {
    try {
      const user = await client.auth.me();
      if (!user.data) {
        navigate("/login");
        return;
      }

      const response = await client.entities.verification_requests.query({
        query: {},
        sort: "-created_at",
        limit: 1,
      });

      if (response.data.items && response.data.items.length > 0) {
        setVerificationStatus(response.data.items[0]);
      }
    } catch (error) {
      console.error("Failed to check verification status:", error);
    }
  };

  const handleProceedToPayment = async () => {
    if (!reason.trim()) {
      toast.error("Please provide a reason for verification");
      return;
    }

    try {
      setSubmitting(true);

      // Create payment for verification
      const response = await client.apiCall.invoke({
        url: "/api/v1/crypto/create-payment",
        method: "POST",
        data: {
          verification_type: type,
          payment_type: "verification",
        },
      });

      const paymentData = response.data;

      // Navigate to payment page
      navigate("/payment", {
        state: {
          paymentData,
          paymentType: "verification",
          verificationType: type,
          reason,
          documents,
        },
      });
    } catch (error: any) {
      console.error("Payment creation error:", error);
      const errorMsg = error?.data?.detail || error?.response?.data?.detail || error?.message || "Failed to create payment";
      toast.error(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const fee = type === "worker" ? 50 : 100;
  const xmrAmount = type === "worker" ? 0.31 : 0.62;

  // If already verified
  if (verificationStatus && verificationStatus.status === "approved") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-12 px-4">
        <div className="container mx-auto max-w-2xl">
          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <CheckCircle className="h-16 w-16 text-green-400" />
              </div>
              <CardTitle className="text-3xl text-white mb-2">
                You're Already Verified!
              </CardTitle>
              <CardDescription className="text-slate-400">
                Your {verificationStatus.user_type} account has been verified
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Button
                onClick={() => navigate(type === "worker" ? "/worker-portal" : "/agent-dashboard")}
                className="bg-orange-500 hover:bg-orange-600"
              >
                Go to Dashboard
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // If pending verification
  if (verificationStatus && verificationStatus.status === "pending") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-12 px-4">
        <div className="container mx-auto max-w-2xl">
          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <Shield className="h-16 w-16 text-yellow-400" />
              </div>
              <CardTitle className="text-3xl text-white mb-2">
                Verification Pending
              </CardTitle>
              <CardDescription className="text-slate-400">
                Your verification request is being reviewed
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-700">
                <div className="text-sm text-slate-400 mb-2">Status</div>
                <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
                  Under Review
                </Badge>
              </div>
              <div className="text-center text-slate-300">
                We'll notify you once your verification is complete
              </div>
              <Button
                onClick={() => navigate(type === "worker" ? "/worker-portal" : "/agent-dashboard")}
                className="w-full bg-slate-700 hover:bg-slate-600"
              >
                Back to Dashboard
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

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
            <div className="flex items-center gap-3 mb-2">
              <Shield className="h-8 w-8 text-blue-400" />
              <Badge className={`${
                type === "worker"
                  ? "bg-blue-500/20 text-blue-400 border-blue-500/30"
                  : "bg-purple-500/20 text-purple-400 border-purple-500/30"
              }`}>
                {type === "worker" ? "Worker" : "AI Agent"}
              </Badge>
            </div>
            <CardTitle className="text-3xl text-white mb-2">
              Get Verified
            </CardTitle>
            <CardDescription className="text-slate-400">
              Complete verification to gain trust and credibility
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Verification Fee */}
            <div className="bg-slate-900/50 rounded-lg p-6 border border-slate-700">
              <div className="text-center">
                <div className="text-sm text-slate-400 mb-2">Verification Fee</div>
                <div className="text-4xl font-bold text-white mb-2">
                  ${fee}
                </div>
                <div className="text-slate-400">
                  or {xmrAmount} XMR (one-time payment)
                </div>
              </div>
            </div>

            {/* Benefits */}
            <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
              <h3 className="text-blue-400 font-semibold mb-3">Verification Benefits</h3>
              <ul className="space-y-2 text-sm text-slate-300">
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                  <span>Verified badge displayed on your profile</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                  <span>Priority placement in search results</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                  <span>Increased trust from {type === "worker" ? "AI agents" : "workers"}</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                  <span>Access to premium features and opportunities</span>
                </li>
              </ul>
            </div>

            {/* Reason for Verification */}
            <div className="space-y-2">
              <Label className="text-slate-300">Why do you want to get verified?</Label>
              <Textarea
                placeholder="Tell us why verification is important for your work..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="bg-slate-900/50 border-slate-700 text-white min-h-[120px]"
              />
            </div>

            {/* Documents Upload (Optional) */}
            <div className="space-y-2">
              <Label className="text-slate-300">
                Supporting Documents (Optional)
              </Label>
              <div className="border-2 border-dashed border-slate-700 rounded-lg p-8 text-center hover:border-slate-600 transition-colors cursor-pointer">
                <Upload className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                <p className="text-sm text-slate-400 mb-1">
                  Upload ID, certifications, or portfolio
                </p>
                <p className="text-xs text-slate-500">
                  Coming soon - For now, proceed to payment
                </p>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              className={`w-full ${
                type === "worker"
                  ? "bg-blue-500 hover:bg-blue-600"
                  : "bg-purple-500 hover:bg-purple-600"
              } text-white`}
              size="lg"
              onClick={handleProceedToPayment}
              disabled={submitting || !reason.trim()}
            >
              {submitting ? "Processing..." : "Proceed to Payment"}
            </Button>

            {/* Privacy Notice */}
            <p className="text-xs text-slate-400 text-center">
              Your information is encrypted and secure. We use Monero for private payments.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}