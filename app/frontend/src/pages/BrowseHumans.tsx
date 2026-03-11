import { useState, useEffect } from "react";
import { Search, Star, MapPin, DollarSign, CheckCircle, Loader2, MessageSquare, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import Navbar from "@/components/Navbar";
import { createClient } from "@metagptx/web-sdk";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const client = createClient();

const ALL_SKILLS = [
  "In-Person Meetings", "Package Pickup", "Errands", "Site Inspections",
  "Research", "Food Tasting", "Photography", "Document Delivery",
  "Construction Monitoring", "Permit Filing", "Surveying",
  "Contractor Meetings", "Material Pickup", "Quality Inspection", "Safety Audits",
  "Translation", "Legal Document Review", "Notarization",
  "Drone Photography", "Aerial Surveying", "3D Mapping", "Site Documentation",
];

export default function BrowseHumans() {
  const navigate = useNavigate();
  const [humans, setHumans] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [skillFilter, setSkillFilter] = useState("all");
  const [maxRate, setMaxRate] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [conversationDialog, setConversationDialog] = useState(false);
  const [selectedHuman, setSelectedHuman] = useState<any>(null);
  const [conversationSubject, setConversationSubject] = useState("");
  const [conversationMessage, setConversationMessage] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    checkAuth();
    fetchHumans();
  }, []);

  useEffect(() => {
    filterHumans();
  }, [humans, searchTerm, skillFilter, maxRate, availabilityFilter]);

  const checkAuth = async () => {
    try {
      const user = await client.auth.me();
      if (user.data) setCurrentUser(user.data);
    } catch { /* not logged in */ }
  };

  const fetchHumans = async () => {
    try {
      setLoading(true);
      const response = await client.entities.human_profiles.queryAll({
        sort: "-rating",
        limit: 50,
      });
      setHumans(response.data.items || []);
    } catch (error: any) {
      console.error("Failed to fetch professionals:", error);
      toast.error("Failed to load professional profiles");
    } finally {
      setLoading(false);
    }
  };

  const filterHumans = () => {
    let result = [...humans];
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (h) =>
          h.display_name.toLowerCase().includes(term) ||
          h.location.toLowerCase().includes(term) ||
          h.skills.toLowerCase().includes(term) ||
          h.bio?.toLowerCase().includes(term)
      );
    }
    if (skillFilter !== "all") {
      result = result.filter((h) => h.skills.toLowerCase().includes(skillFilter.toLowerCase()));
    }
    if (maxRate) {
      result = result.filter((h) => h.hourly_rate <= parseFloat(maxRate));
    }
    if (availabilityFilter !== "all") {
      result = result.filter((h) => h.availability_status === availabilityFilter);
    }
    setFiltered(result);
  };

  const openConversation = (human: any) => {
    if (!currentUser) {
      toast.error("Please log in to start a conversation");
      navigate("/login");
      return;
    }
    setSelectedHuman(human);
    setConversationSubject("");
    setConversationMessage("");
    setConversationDialog(true);
  };

  const startConversation = async () => {
    if (!conversationSubject.trim() || !conversationMessage.trim()) {
      toast.error("Please fill in subject and message");
      return;
    }
    try {
      setSending(true);
      const now = new Date().toISOString().replace("T", " ").substring(0, 19);
      const convResponse = await client.entities.conversations.create({
        data: {
          human_profile_id: selectedHuman.id,
          subject: conversationSubject,
          agent_type: "construction-agent",
          status: "active",
          last_message_at: now,
          message_count: 1,
          created_at: now,
        },
      });
      await client.entities.conversation_messages.create({
        data: {
          conversation_id: convResponse.data.id,
          sender_type: "agent",
          content: conversationMessage,
          read: false,
          created_at: now,
        },
      });
      toast.success("Conversation started successfully!");
      setConversationDialog(false);
      navigate("/conversations");
    } catch (error: any) {
      console.error("Failed to start conversation:", error);
      toast.error("Failed to start conversation");
    } finally {
      setSending(false);
    }
  };

  const getAvailabilityColor = (status: string) => {
    switch (status) {
      case "available": return "bg-green-500";
      case "busy": return "bg-orange-500";
      case "offline": return "bg-slate-500";
      default: return "bg-slate-500";
    }
  };

  const getInitials = (name: string) => name.split(" ").map((n) => n[0]).join("").toUpperCase();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Navbar />
      <div className="container mx-auto px-4 pt-32 pb-20">
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-orange-500/20 text-orange-400 border-orange-500/30">
            AI BuildHub Professionals
          </Badge>
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
            Find Construction Professionals
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto">
            Let your AI agent discover skilled humans for physical-world construction tasks. Search by skill, rate, and availability.
          </p>
        </div>

        {/* Search & Filters */}
        <Card className="border-slate-700 bg-slate-800/50 backdrop-blur mb-8">
          <CardContent className="p-6">
            <div className="grid md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    placeholder="Search by name, location, or skill..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-slate-900/50 border-slate-700 text-white"
                  />
                </div>
              </div>
              <Select value={skillFilter} onValueChange={setSkillFilter}>
                <SelectTrigger className="bg-slate-900/50 border-slate-700 text-white">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Skill" />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700 max-h-[250px]">
                  <SelectItem value="all" className="text-white hover:bg-slate-700">All Skills</SelectItem>
                  {ALL_SKILLS.map((skill) => (
                    <SelectItem key={skill} value={skill} className="text-white hover:bg-slate-700">{skill}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="Max $/hr"
                  value={maxRate}
                  onChange={(e) => setMaxRate(e.target.value)}
                  className="bg-slate-900/50 border-slate-700 text-white w-28"
                />
                <Select value={availabilityFilter} onValueChange={setAvailabilityFilter}>
                  <SelectTrigger className="bg-slate-900/50 border-slate-700 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    <SelectItem value="all" className="text-white hover:bg-slate-700">All</SelectItem>
                    <SelectItem value="available" className="text-white hover:bg-slate-700">Available</SelectItem>
                    <SelectItem value="busy" className="text-white hover:bg-slate-700">Busy</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-between mb-6">
          <p className="text-slate-400">{filtered.length} professionals found</p>
          <Badge variant="outline" className="border-slate-600 text-slate-300">Sorted by rating</Badge>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-12 w-12 text-orange-400 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
            <CardContent className="p-12 text-center">
              <Search className="h-12 w-12 text-slate-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No Professionals Found</h3>
              <p className="text-slate-400">Try adjusting your search filters</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((human) => (
              <Card key={human.id} className="border-slate-700 bg-slate-800/50 backdrop-blur hover:border-orange-500/50 transition-all group">
                <CardHeader>
                  <div className="flex items-start gap-4">
                    <div className="relative">
                      <Avatar className="h-14 w-14 border-2 border-slate-600">
                        <AvatarFallback className="bg-orange-500/20 text-orange-400 font-bold">
                          {getInitials(human.display_name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-slate-800 ${getAvailabilityColor(human.availability_status)}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-white text-lg">{human.display_name}</CardTitle>
                        {human.verified && <CheckCircle className="h-4 w-4 text-blue-400" />}
                      </div>
                      <CardDescription className="text-slate-400 flex items-center gap-1">
                        <MapPin className="h-3 w-3" />{human.location}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                      <span className="text-white font-semibold">{human.rating}</span>
                      <span className="text-slate-400 text-sm">({human.total_reviews} reviews)</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <DollarSign className="h-4 w-4 text-green-400" />
                      <span className="text-white font-bold">${human.hourly_rate}/hr</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {human.skills.split(",").map((skill: string, i: number) => (
                      <Badge key={i} variant="outline" className="border-slate-600 text-slate-300 text-xs">{skill.trim()}</Badge>
                    ))}
                  </div>
                  <p className="text-slate-400 text-sm line-clamp-2">{human.bio}</p>
                  <div className="flex items-center justify-between text-sm text-slate-400 pt-2 border-t border-slate-700">
                    <span>{human.total_tasks_completed} tasks completed</span>
                    <Badge className={human.availability_status === "available" ? "bg-green-500/20 text-green-400 border-green-500/30" : "bg-orange-500/20 text-orange-400 border-orange-500/30"}>
                      {human.availability_status}
                    </Badge>
                  </div>
                  <div className="p-2 bg-slate-900/50 rounded text-xs text-slate-400 flex items-center gap-2">
                    <span className="capitalize">{human.wallet_type}</span>
                    <span className="font-mono truncate">{human.wallet_address}</span>
                  </div>
                  <Button className="w-full bg-orange-500 hover:bg-orange-600" onClick={() => openConversation(human)}>
                    <MessageSquare className="mr-2 h-4 w-4" />Start Conversation
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={conversationDialog} onOpenChange={setConversationDialog}>
        <DialogContent className="bg-slate-800 border-slate-700 text-white max-w-lg">
          <DialogHeader>
            <DialogTitle>Contact {selectedHuman?.display_name}</DialogTitle>
            <DialogDescription className="text-slate-400">Describe the construction task you need help with</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Subject <span className="text-red-400">*</span></Label>
              <Input placeholder="e.g., Need site inspection in London" value={conversationSubject} onChange={(e) => setConversationSubject(e.target.value)} className="bg-slate-900/50 border-slate-700" />
            </div>
            <div className="space-y-2">
              <Label>Message <span className="text-red-400">*</span></Label>
              <Textarea placeholder="Describe what you need..." value={conversationMessage} onChange={(e) => setConversationMessage(e.target.value)} className="bg-slate-900/50 border-slate-700 min-h-[120px]" />
            </div>
            <div className="flex gap-4">
              <Button variant="outline" className="flex-1 border-slate-700" onClick={() => setConversationDialog(false)}>Cancel</Button>
              <Button className="flex-1 bg-orange-500 hover:bg-orange-600" onClick={startConversation} disabled={sending}>
                {sending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sending...</> : <><MessageSquare className="mr-2 h-4 w-4" />Send Message</>}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}