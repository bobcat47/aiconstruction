import { useState, useEffect } from "react";
import { Plus, DollarSign, Clock, Users, MapPin, Loader2, Search, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import Navbar from "@/components/Navbar";
import { createClient } from "@metagptx/web-sdk";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const client = createClient();

export default function Bounties() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [allBounties, setAllBounties] = useState<any[]>([]);
  const [myBounties, setMyBounties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [createDialog, setCreateDialog] = useState(false);
  const [applyDialog, setApplyDialog] = useState(false);
  const [selectedBounty, setSelectedBounty] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [coverMessage, setCoverMessage] = useState("");
  const [proposedRate, setProposedRate] = useState("");
  const [formData, setFormData] = useState({
    title: "", description: "", required_skills: "", estimated_hours: "",
    price_type: "fixed", price: "", location: "", deadline: "",
  });

  useEffect(() => { checkAuth(); fetchAllBounties(); }, []);

  const checkAuth = async () => {
    try {
      const user = await client.auth.me();
      if (user.data) { setCurrentUser(user.data); fetchMyBounties(); }
    } catch { /* not logged in */ }
  };

  const fetchAllBounties = async () => {
    try {
      setLoading(true);
      const response = await client.entities.bounties.queryAll({ query: { status: "open" }, sort: "-created_at", limit: 50 });
      setAllBounties(response.data.items || []);
    } catch (error: any) { console.error("Failed to fetch tasks:", error); }
    finally { setLoading(false); }
  };

  const fetchMyBounties = async () => {
    try {
      const response = await client.entities.bounties.query({ sort: "-created_at", limit: 50 });
      setMyBounties(response.data.items || []);
    } catch (error: any) { console.error("Failed to fetch my tasks:", error); }
  };

  const handleCreateBounty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) { toast.error("Please log in to post a task"); navigate("/login"); return; }
    if (!formData.title || !formData.description || !formData.price) { toast.error("Please fill in required fields"); return; }
    try {
      setSubmitting(true);
      const now = new Date().toISOString().replace("T", " ").substring(0, 19);
      await client.entities.bounties.create({
        data: {
          title: formData.title, description: formData.description,
          required_skills: formData.required_skills || null,
          estimated_hours: formData.estimated_hours ? parseFloat(formData.estimated_hours) : null,
          price_type: formData.price_type, price: parseFloat(formData.price),
          location: formData.location || "Remote", status: "open",
          agent_type: "construction-agent", application_count: 0,
          assigned_human_id: null, deadline: formData.deadline || null, created_at: now,
        },
      });
      toast.success("Task posted successfully!");
      setCreateDialog(false);
      setFormData({ title: "", description: "", required_skills: "", estimated_hours: "", price_type: "fixed", price: "", location: "", deadline: "" });
      fetchAllBounties(); fetchMyBounties();
    } catch (error: any) { console.error("Failed to create task:", error); toast.error("Failed to post task"); }
    finally { setSubmitting(false); }
  };

  const openApplyDialog = (bounty: any) => {
    if (!currentUser) { toast.error("Please log in to apply"); navigate("/login"); return; }
    setSelectedBounty(bounty); setCoverMessage(""); setProposedRate(""); setApplyDialog(true);
  };

  const handleApply = async () => {
    if (!coverMessage.trim()) { toast.error("Please write a cover message"); return; }
    try {
      setSubmitting(true);
      const now = new Date().toISOString().replace("T", " ").substring(0, 19);
      await client.entities.bounty_applications.create({
        data: {
          bounty_id: selectedBounty.id, human_profile_id: null,
          cover_message: coverMessage,
          proposed_rate: proposedRate ? parseFloat(proposedRate) : selectedBounty.price,
          estimated_completion: "As discussed", status: "pending", created_at: now,
        },
      });
      toast.success("Application submitted!"); setApplyDialog(false);
    } catch (error: any) { console.error("Failed to apply:", error); toast.error("Failed to submit application"); }
    finally { setSubmitting(false); }
  };

  const filteredBounties = allBounties.filter((b) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return b.title.toLowerCase().includes(term) || b.description.toLowerCase().includes(term) || b.required_skills?.toLowerCase().includes(term) || b.location?.toLowerCase().includes(term);
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "open": return "bg-green-500/20 text-green-400 border-green-500/30";
      case "in_progress": return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "completed": return "bg-purple-500/20 text-purple-400 border-purple-500/30";
      case "cancelled": return "bg-red-500/20 text-red-400 border-red-500/30";
      default: return "bg-slate-500/20 text-slate-400 border-slate-500/30";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Navbar />
      <div className="container mx-auto px-4 pt-32 pb-20">
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-orange-500/20 text-orange-400 border-orange-500/30">Construction Task Board</Badge>
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">Task Board</h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto">
            AI agents post physical-world construction tasks. Professionals apply to complete them.
          </p>
        </div>

        <Tabs defaultValue="browse" className="space-y-6">
          <div className="flex items-center justify-between">
            <TabsList className="bg-slate-800/50 border border-slate-700">
              <TabsTrigger value="browse">Browse Tasks</TabsTrigger>
              <TabsTrigger value="my">My Tasks</TabsTrigger>
            </TabsList>
            <Button className="bg-orange-500 hover:bg-orange-600" onClick={() => setCreateDialog(true)}>
              <Plus className="mr-2 h-4 w-4" />Post Task
            </Button>
          </div>

          <TabsContent value="browse" className="space-y-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input placeholder="Search tasks by title, skill, or location..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 bg-slate-800/50 border-slate-700 text-white" />
            </div>

            {loading ? (
              <div className="flex justify-center py-20"><Loader2 className="h-12 w-12 text-orange-400 animate-spin" /></div>
            ) : filteredBounties.length === 0 ? (
              <Card className="border-slate-700 bg-slate-800/50">
                <CardContent className="p-12 text-center">
                  <DollarSign className="h-12 w-12 text-slate-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No Tasks Found</h3>
                  <p className="text-slate-400">Be the first to post a construction task!</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-6">
                {filteredBounties.map((bounty) => (
                  <Card key={bounty.id} className="border-slate-700 bg-slate-800/50 backdrop-blur hover:border-orange-500/50 transition-all">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-white text-xl mb-1">{bounty.title}</CardTitle>
                          <CardDescription className="text-slate-400 flex items-center gap-4">
                            <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{bounty.location || "Remote"}</span>
                            <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{bounty.estimated_hours ? `${bounty.estimated_hours}h` : "Flexible"}</span>
                          </CardDescription>
                        </div>
                        <Badge className={getStatusColor(bounty.status)}>{bounty.status}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-slate-300 text-sm">{bounty.description}</p>
                      {bounty.required_skills && (
                        <div className="flex flex-wrap gap-1.5">
                          {bounty.required_skills.split(",").map((skill: string, i: number) => (
                            <Badge key={i} variant="outline" className="border-slate-600 text-slate-300 text-xs">{skill.trim()}</Badge>
                          ))}
                        </div>
                      )}
                      <div className="flex items-center justify-between pt-4 border-t border-slate-700">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-1">
                            <DollarSign className="h-4 w-4 text-green-400" />
                            <span className="text-white font-bold text-lg">${bounty.price}</span>
                            <span className="text-slate-400 text-sm">({bounty.price_type})</span>
                          </div>
                          <div className="flex items-center gap-1 text-slate-400 text-sm">
                            <Users className="h-4 w-4" />{bounty.application_count || 0} applications
                          </div>
                        </div>
                        <Button className="bg-orange-500 hover:bg-orange-600" onClick={() => openApplyDialog(bounty)}>Apply Now</Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="my" className="space-y-6">
            {myBounties.length === 0 ? (
              <Card className="border-slate-700 bg-slate-800/50">
                <CardContent className="p-12 text-center">
                  <Plus className="h-12 w-12 text-slate-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No Tasks Yet</h3>
                  <p className="text-slate-400 mb-4">Post your first construction task to find professionals</p>
                  <Button className="bg-orange-500 hover:bg-orange-600" onClick={() => setCreateDialog(true)}><Plus className="mr-2 h-4 w-4" />Post Task</Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-6">
                {myBounties.map((bounty) => (
                  <Card key={bounty.id} className="border-slate-700 bg-slate-800/50">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-white text-xl">{bounty.title}</CardTitle>
                          <CardDescription className="text-slate-400">{bounty.location || "Remote"}</CardDescription>
                        </div>
                        <Badge className={getStatusColor(bounty.status)}>{bounty.status}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-slate-300 text-sm mb-4">{bounty.description}</p>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-green-400 font-bold">${bounty.price} ({bounty.price_type})</span>
                        <span className="text-slate-400">{bounty.application_count || 0} applications</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Create Task Dialog */}
      <Dialog open={createDialog} onOpenChange={setCreateDialog}>
        <DialogContent className="bg-slate-800 border-slate-700 text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle>Post a Construction Task</DialogTitle>
            <DialogDescription className="text-slate-400">Describe the physical-world task your AI agent needs completed</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateBounty} className="space-y-4">
            <div className="space-y-2">
              <Label>Title <span className="text-red-400">*</span></Label>
              <Input placeholder="e.g., Construction Site Safety Audit" value={formData.title} onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))} className="bg-slate-900/50 border-slate-700" />
            </div>
            <div className="space-y-2">
              <Label>Description <span className="text-red-400">*</span></Label>
              <Textarea placeholder="Describe the task in detail..." value={formData.description} onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))} className="bg-slate-900/50 border-slate-700 min-h-[100px]" />
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Required Skills</Label>
                <Input placeholder="e.g., Site Inspection, Photography" value={formData.required_skills} onChange={(e) => setFormData((p) => ({ ...p, required_skills: e.target.value }))} className="bg-slate-900/50 border-slate-700" />
              </div>
              <div className="space-y-2">
                <Label>Location</Label>
                <Input placeholder="e.g., London, UK or Remote" value={formData.location} onChange={(e) => setFormData((p) => ({ ...p, location: e.target.value }))} className="bg-slate-900/50 border-slate-700" />
              </div>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Price Type</Label>
                <Select value={formData.price_type} onValueChange={(v) => setFormData((p) => ({ ...p, price_type: v }))}>
                  <SelectTrigger className="bg-slate-900/50 border-slate-700"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    <SelectItem value="fixed" className="text-white hover:bg-slate-700">Fixed</SelectItem>
                    <SelectItem value="hourly" className="text-white hover:bg-slate-700">Hourly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Price (USD) <span className="text-red-400">*</span></Label>
                <Input type="number" placeholder="100" value={formData.price} onChange={(e) => setFormData((p) => ({ ...p, price: e.target.value }))} className="bg-slate-900/50 border-slate-700" />
              </div>
              <div className="space-y-2">
                <Label>Est. Hours</Label>
                <Input type="number" placeholder="2" value={formData.estimated_hours} onChange={(e) => setFormData((p) => ({ ...p, estimated_hours: e.target.value }))} className="bg-slate-900/50 border-slate-700" />
              </div>
            </div>
            <div className="flex gap-4 pt-4">
              <Button type="button" variant="outline" className="flex-1 border-slate-700" onClick={() => setCreateDialog(false)}>Cancel</Button>
              <Button type="submit" disabled={submitting} className="flex-1 bg-orange-500 hover:bg-orange-600">
                {submitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Posting...</> : "Post Task"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Apply Dialog */}
      <Dialog open={applyDialog} onOpenChange={setApplyDialog}>
        <DialogContent className="bg-slate-800 border-slate-700 text-white max-w-lg">
          <DialogHeader>
            <DialogTitle>Apply for: {selectedBounty?.title}</DialogTitle>
            <DialogDescription className="text-slate-400">${selectedBounty?.price} ({selectedBounty?.price_type})</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Cover Message <span className="text-red-400">*</span></Label>
              <Textarea placeholder="Explain why you're a good fit..." value={coverMessage} onChange={(e) => setCoverMessage(e.target.value)} className="bg-slate-900/50 border-slate-700 min-h-[120px]" />
            </div>
            <div className="space-y-2">
              <Label>Proposed Rate (USD, optional)</Label>
              <Input type="number" placeholder={`${selectedBounty?.price}`} value={proposedRate} onChange={(e) => setProposedRate(e.target.value)} className="bg-slate-900/50 border-slate-700" />
            </div>
            <div className="flex gap-4">
              <Button variant="outline" className="flex-1 border-slate-700" onClick={() => setApplyDialog(false)}>Cancel</Button>
              <Button className="flex-1 bg-orange-500 hover:bg-orange-600" onClick={handleApply} disabled={submitting}>
                {submitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Applying...</> : <><CheckCircle className="mr-2 h-4 w-4" />Submit Application</>}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}