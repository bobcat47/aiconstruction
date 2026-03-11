import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Upload, Loader2, CheckCircle, AlertCircle, ArrowLeft } from "lucide-react";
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

export default function BrokerVerification() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [existingBroker, setExistingBroker] = useState<any>(null);

  const [formData, setFormData] = useState({
    license_number: "",
    license_state: "",
    license_expiry: "",
    company_name: "",
    phone: "",
    performance_bond_amount: "",
  });

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const user = await client.auth.me();
      if (!user.data) {
        toast.error("Please log in to apply for broker verification");
        navigate("/login");
        return;
      }
      setCurrentUser(user.data);
      await checkExistingBroker(user.data.id);
    } catch (error) {
      console.error("Auth error:", error);
      navigate("/login");
    } finally {
      setLoading(false);
    }
  };

  const checkExistingBroker = async (userId: string) => {
    try {
      const response = await client.entities.brokers.query({
        query: {},
        limit: 1,
      });
      if (response.data.items && response.data.items.length > 0) {
        setExistingBroker(response.data.items[0]);
      }
    } catch (error) {
      console.error("Failed to check existing broker:", error);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.license_number || !formData.license_state || !formData.license_expiry || !formData.company_name) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      setSubmitting(true);

      await client.entities.brokers.create({
        data: {
          license_number: formData.license_number,
          license_state: formData.license_state,
          license_expiry: formData.license_expiry,
          verification_status: "pending",
          background_check_status: "pending",
          performance_bond_amount: formData.performance_bond_amount ? parseFloat(formData.performance_bond_amount) : 0,
          rating: 0,
          total_transactions: 0,
          company_name: formData.company_name,
          phone: formData.phone,
          created_at: new Date().toISOString().replace("T", " ").substring(0, 19),
        },
      });

      toast.success("Broker verification application submitted successfully!");
      navigate("/agent-dashboard");
    } catch (error: any) {
      console.error("Failed to submit application:", error);
      toast.error("Failed to submit broker verification application");
    } finally {
      setSubmitting(false);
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

  if (existingBroker) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <Navbar />
        <div className="container mx-auto px-4 pt-24 pb-20">
          <Button
            variant="ghost"
            className="mb-6 text-slate-300 hover:text-white"
            onClick={() => navigate("/agent-dashboard")}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>

          <div className="max-w-2xl mx-auto">
            <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <Shield className="h-8 w-8 text-green-400" />
                  <Badge
                    className={
                      existingBroker.verification_status === "verified"
                        ? "bg-green-500/20 text-green-400 border-green-500/30"
                        : existingBroker.verification_status === "pending"
                        ? "bg-orange-500/20 text-orange-400 border-orange-500/30"
                        : "bg-red-500/20 text-red-400 border-red-500/30"
                    }
                  >
                    {existingBroker.verification_status}
                  </Badge>
                </div>
                <CardTitle className="text-white text-2xl">Broker Verification Status</CardTitle>
                <CardDescription className="text-slate-400">
                  Your broker application details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-slate-400">License Number</Label>
                    <p className="text-white font-semibold">{existingBroker.license_number}</p>
                  </div>
                  <div>
                    <Label className="text-slate-400">License State</Label>
                    <p className="text-white font-semibold">{existingBroker.license_state}</p>
                  </div>
                  <div>
                    <Label className="text-slate-400">Company Name</Label>
                    <p className="text-white font-semibold">{existingBroker.company_name}</p>
                  </div>
                  <div>
                    <Label className="text-slate-400">Background Check</Label>
                    <Badge
                      className={
                        existingBroker.background_check_status === "passed"
                          ? "bg-green-500/20 text-green-400 border-green-500/30"
                          : "bg-orange-500/20 text-orange-400 border-orange-500/30"
                      }
                    >
                      {existingBroker.background_check_status}
                    </Badge>
                  </div>
                </div>

                {existingBroker.verification_status === "pending" && (
                  <div className="p-4 bg-orange-500/10 border border-orange-500/30 rounded-lg">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="h-5 w-5 text-orange-400 shrink-0 mt-0.5" />
                      <div>
                        <h3 className="text-orange-400 font-semibold mb-1">Verification In Progress</h3>
                        <p className="text-slate-300 text-sm">
                          Our team is reviewing your broker license and conducting background checks. This typically takes 2-3 business days.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {existingBroker.verification_status === "verified" && (
                  <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-green-400 shrink-0 mt-0.5" />
                      <div>
                        <h3 className="text-green-400 font-semibold mb-1">Verification Complete</h3>
                        <p className="text-slate-300 text-sm">
                          You are now a verified broker and can post land listings with proper authorization.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Navbar />

      <div className="container mx-auto px-4 pt-24 pb-20">
        <Button
          variant="ghost"
          className="mb-6 text-slate-300 hover:text-white"
          onClick={() => navigate("/agent-dashboard")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>

        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <Badge className="mb-4 bg-green-500/20 text-green-400 border-green-500/30">
              Broker Verification
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Become a Verified Broker
            </h1>
            <p className="text-xl text-slate-300">
              Get verified to post land listings and earn commissions
            </p>
          </div>

          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
            <CardHeader>
              <CardTitle className="text-white text-2xl">Broker Application</CardTitle>
              <CardDescription className="text-slate-400">
                Provide your real estate license information for verification
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="license_number" className="text-white">
                    Real Estate License Number <span className="text-red-400">*</span>
                  </Label>
                  <Input
                    id="license_number"
                    placeholder="e.g., RE123456789"
                    value={formData.license_number}
                    onChange={(e) => handleInputChange("license_number", e.target.value)}
                    className="bg-slate-900/50 border-slate-700 text-white"
                    required
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="license_state" className="text-white">
                      License State <span className="text-red-400">*</span>
                    </Label>
                    <Select value={formData.license_state} onValueChange={(value) => handleInputChange("license_state", value)}>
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
                    <Label htmlFor="license_expiry" className="text-white">
                      License Expiry Date <span className="text-red-400">*</span>
                    </Label>
                    <Input
                      id="license_expiry"
                      type="date"
                      value={formData.license_expiry}
                      onChange={(e) => handleInputChange("license_expiry", e.target.value)}
                      className="bg-slate-900/50 border-slate-700 text-white"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="company_name" className="text-white">
                    Brokerage Company Name <span className="text-red-400">*</span>
                  </Label>
                  <Input
                    id="company_name"
                    placeholder="e.g., ABC Realty Group"
                    value={formData.company_name}
                    onChange={(e) => handleInputChange("company_name", e.target.value)}
                    className="bg-slate-900/50 border-slate-700 text-white"
                    required
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-white">
                      Contact Phone
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="(555) 123-4567"
                      value={formData.phone}
                      onChange={(e) => handleInputChange("phone", e.target.value)}
                      className="bg-slate-900/50 border-slate-700 text-white"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="performance_bond_amount" className="text-white">
                      Performance Bond Amount (USD)
                    </Label>
                    <Input
                      id="performance_bond_amount"
                      type="number"
                      placeholder="10000"
                      value={formData.performance_bond_amount}
                      onChange={(e) => handleInputChange("performance_bond_amount", e.target.value)}
                      className="bg-slate-900/50 border-slate-700 text-white"
                    />
                  </div>
                </div>

                <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                  <h3 className="text-blue-400 font-semibold mb-2">Verification Process</h3>
                  <ul className="text-slate-300 text-sm space-y-1">
                    <li>• License verification with state regulatory board</li>
                    <li>• Background check (criminal and credit)</li>
                    <li>• Review typically completes in 2-3 business days</li>
                    <li>• You'll receive email notification upon approval</li>
                  </ul>
                </div>

                <div className="flex gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 border-slate-700 text-slate-300 hover:bg-slate-800"
                    onClick={() => navigate("/agent-dashboard")}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 bg-green-500 hover:bg-green-600"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Shield className="mr-2 h-4 w-4" />
                        Submit Application
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}