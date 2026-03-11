import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FileText, Plus, Loader2, CheckCircle, Clock, XCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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

const PERMIT_TYPES = [
  "building",
  "electrical",
  "plumbing",
  "mechanical",
  "grading",
  "demolition",
  "fire_safety",
  "environmental",
];

export default function PermitTracking() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [permits, setPermits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    permit_type: "",
    permit_number: "",
    jurisdiction: "",
    application_date: "",
    cost: "",
    notes: "",
  });

  useEffect(() => {
    if (projectId) {
      fetchPermits();
    }
  }, [projectId]);

  const fetchPermits = async () => {
    try {
      setLoading(true);
      const response = await client.entities.permits.queryAll({
        query: { project_id: parseInt(projectId!) },
        sort: "-application_date",
      });
      setPermits(response.data.items || []);
    } catch (error: any) {
      console.error("Failed to fetch permits:", error);
      toast.error("Failed to load permits");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.permit_type || !formData.jurisdiction) {
      toast.error("Please fill in required fields");
      return;
    }

    try {
      setSubmitting(true);

      await client.entities.permits.create({
        data: {
          project_id: parseInt(projectId!),
          permit_type: formData.permit_type,
          permit_number: formData.permit_number || null,
          jurisdiction: formData.jurisdiction,
          application_date: formData.application_date || new Date().toISOString().split("T")[0],
          approval_date: null,
          expiry_date: null,
          status: "pending",
          cost: formData.cost ? parseFloat(formData.cost) : 0,
          notes: formData.notes || null,
          created_at: new Date().toISOString().replace("T", " ").substring(0, 19),
        },
      });

      toast.success("Permit application created successfully");
      setDialogOpen(false);
      setFormData({
        permit_type: "",
        permit_number: "",
        jurisdiction: "",
        application_date: "",
        cost: "",
        notes: "",
      });
      await fetchPermits();
    } catch (error: any) {
      console.error("Failed to create permit:", error);
      toast.error("Failed to create permit application");
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="h-5 w-5 text-green-400" />;
      case "pending":
        return <Clock className="h-5 w-5 text-orange-400" />;
      case "rejected":
        return <XCircle className="h-5 w-5 text-red-400" />;
      case "expired":
        return <XCircle className="h-5 w-5 text-slate-400" />;
      default:
        return <FileText className="h-5 w-5 text-slate-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-500/20 text-green-400 border-green-500/30";
      case "pending":
        return "bg-orange-500/20 text-orange-400 border-orange-500/30";
      case "rejected":
        return "bg-red-500/20 text-red-400 border-red-500/30";
      case "expired":
        return "bg-slate-500/20 text-slate-400 border-slate-500/30";
      default:
        return "bg-slate-500/20 text-slate-400 border-slate-500/30";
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Navbar />

      <div className="container mx-auto px-4 pt-24 pb-20">
        <Button
          variant="ghost"
          className="mb-6 text-slate-300 hover:text-white"
          onClick={() => navigate("/project-management")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Projects
        </Button>

        <div className="flex items-center justify-between mb-8">
          <div>
            <Badge className="mb-2 bg-blue-500/20 text-blue-400 border-blue-500/30">
              Permit Tracking
            </Badge>
            <h1 className="text-4xl font-bold text-white">Project Permits</h1>
            <p className="text-slate-400 mt-2">Manage building permits and approvals</p>
          </div>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-500 hover:bg-blue-600">
                <Plus className="mr-2 h-4 w-4" />
                New Permit Application
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-slate-800 border-slate-700 text-white max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create Permit Application</DialogTitle>
                <DialogDescription className="text-slate-400">
                  Submit a new permit application for this project
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Permit Type <span className="text-red-400">*</span></Label>
                    <Select
                      value={formData.permit_type}
                      onValueChange={(value) => setFormData((prev) => ({ ...prev, permit_type: value }))}
                    >
                      <SelectTrigger className="bg-slate-900/50 border-slate-700">
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-800 border-slate-700">
                        {PERMIT_TYPES.map((type) => (
                          <SelectItem key={type} value={type} className="text-white hover:bg-slate-700">
                            {type.replace("_", " ").toUpperCase()}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Jurisdiction <span className="text-red-400">*</span></Label>
                    <Input
                      placeholder="e.g., City of Los Angeles"
                      value={formData.jurisdiction}
                      onChange={(e) => setFormData((prev) => ({ ...prev, jurisdiction: e.target.value }))}
                      className="bg-slate-900/50 border-slate-700"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Permit Number</Label>
                    <Input
                      placeholder="e.g., BP-2024-12345"
                      value={formData.permit_number}
                      onChange={(e) => setFormData((prev) => ({ ...prev, permit_number: e.target.value }))}
                      className="bg-slate-900/50 border-slate-700"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Application Date</Label>
                    <Input
                      type="date"
                      value={formData.application_date}
                      onChange={(e) => setFormData((prev) => ({ ...prev, application_date: e.target.value }))}
                      className="bg-slate-900/50 border-slate-700"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Cost (USD)</Label>
                  <Input
                    type="number"
                    placeholder="0.00"
                    value={formData.cost}
                    onChange={(e) => setFormData((prev) => ({ ...prev, cost: e.target.value }))}
                    className="bg-slate-900/50 border-slate-700"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Notes</Label>
                  <Textarea
                    placeholder="Additional notes or requirements..."
                    value={formData.notes}
                    onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
                    className="bg-slate-900/50 border-slate-700"
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 border-slate-700"
                    onClick={() => setDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={submitting} className="flex-1 bg-blue-500 hover:bg-blue-600">
                    {submitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      "Create Application"
                    )}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Permits List */}
        {permits.length === 0 ? (
          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
            <CardContent className="p-12 text-center">
              <FileText className="h-12 w-12 text-slate-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No Permits Yet</h3>
              <p className="text-slate-400 mb-4">Start by creating your first permit application</p>
              <Button onClick={() => setDialogOpen(true)} className="bg-blue-500 hover:bg-blue-600">
                <Plus className="mr-2 h-4 w-4" />
                Create Permit Application
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {permits.map((permit) => (
              <Card key={permit.id} className="border-slate-700 bg-slate-800/50 backdrop-blur">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(permit.status)}
                      <div>
                        <CardTitle className="text-white text-xl">
                          {permit.permit_type.replace("_", " ").toUpperCase()} Permit
                        </CardTitle>
                        <CardDescription className="text-slate-400">
                          {permit.jurisdiction}
                        </CardDescription>
                      </div>
                    </div>
                    <Badge className={getStatusColor(permit.status)}>{permit.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-4 gap-4">
                    {permit.permit_number && (
                      <div className="p-3 bg-slate-900/50 rounded-lg">
                        <p className="text-slate-400 text-sm mb-1">Permit Number</p>
                        <p className="text-white font-semibold">{permit.permit_number}</p>
                      </div>
                    )}
                    <div className="p-3 bg-slate-900/50 rounded-lg">
                      <p className="text-slate-400 text-sm mb-1">Application Date</p>
                      <p className="text-white font-semibold">
                        {permit.application_date ? new Date(permit.application_date).toLocaleDateString() : "N/A"}
                      </p>
                    </div>
                    {permit.approval_date && (
                      <div className="p-3 bg-slate-900/50 rounded-lg">
                        <p className="text-slate-400 text-sm mb-1">Approval Date</p>
                        <p className="text-white font-semibold">
                          {new Date(permit.approval_date).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                    {permit.cost > 0 && (
                      <div className="p-3 bg-slate-900/50 rounded-lg">
                        <p className="text-slate-400 text-sm mb-1">Cost</p>
                        <p className="text-white font-semibold">${permit.cost.toLocaleString()}</p>
                      </div>
                    )}
                  </div>
                  {permit.notes && (
                    <div className="mt-4 p-3 bg-slate-900/50 rounded-lg">
                      <p className="text-slate-400 text-sm mb-1">Notes</p>
                      <p className="text-slate-300 text-sm">{permit.notes}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}