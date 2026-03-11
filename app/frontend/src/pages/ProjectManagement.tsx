import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Calendar, CheckCircle2, Clock, DollarSign, MessageSquare, Upload } from "lucide-react";
import Navbar from "@/components/Navbar";

export default function ProjectManagement() {
  const milestones = [
    { name: "Foundation Complete", status: "completed", date: "Jan 15, 2026" },
    { name: "Framing Complete", status: "completed", date: "Feb 10, 2026" },
    { name: "Electrical Installation", status: "in-progress", date: "Mar 5, 2026" },
    { name: "Plumbing Installation", status: "pending", date: "Mar 20, 2026" },
    { name: "Interior Finishing", status: "pending", date: "Apr 15, 2026" },
  ];

  const teamMembers = [
    { name: "Mike Johnson", role: "General Contractor", status: "active" },
    { name: "Sarah Chen", role: "Structural Engineer", status: "active" },
    { name: "David Lee", role: "Electrician", status: "active" },
    { name: "Emma Wilson", role: "Plumber", status: "pending" },
  ];

  return (
    <div className="min-h-screen bg-slate-900">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Project Header */}
        <div className="mb-8">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">Downtown Office Complex</h1>
              <p className="text-slate-400">15-story mixed-use building with retail and office space</p>
            </div>
            <Badge className="bg-amber-500 text-white text-lg px-4 py-2">In Progress</Badge>
          </div>
          
          <div className="grid md:grid-cols-4 gap-4">
            <Card className="bg-slate-800 border-slate-700">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-sm">Progress</p>
                    <p className="text-2xl font-bold text-white">45%</p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-slate-800 border-slate-700">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-sm">Budget Used</p>
                    <p className="text-2xl font-bold text-white">$5.4M</p>
                  </div>
                  <DollarSign className="h-8 w-8 text-emerald-500" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-slate-800 border-slate-700">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-sm">Days Remaining</p>
                    <p className="text-2xl font-bold text-white">245</p>
                  </div>
                  <Clock className="h-8 w-8 text-amber-500" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-slate-800 border-slate-700">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-400 text-sm">Team Members</p>
                    <p className="text-2xl font-bold text-white">45</p>
                  </div>
                  <Users className="h-8 w-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="timeline" className="space-y-6">
          <TabsList className="bg-slate-800 border border-slate-700">
            <TabsTrigger value="timeline" className="data-[state=active]:bg-blue-500">
              Timeline
            </TabsTrigger>
            <TabsTrigger value="team" className="data-[state=active]:bg-blue-500">
              Team
            </TabsTrigger>
            <TabsTrigger value="communication" className="data-[state=active]:bg-blue-500">
              Communication
            </TabsTrigger>
            <TabsTrigger value="files" className="data-[state=active]:bg-blue-500">
              Files
            </TabsTrigger>
          </TabsList>

          <TabsContent value="timeline" className="space-y-6">
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white text-2xl">Project Milestones</CardTitle>
                <CardDescription className="text-slate-400">
                  Track progress through key project phases
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {milestones.map((milestone, index) => (
                    <div key={index} className="flex items-center space-x-4">
                      <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                        milestone.status === "completed" ? "bg-emerald-500" :
                        milestone.status === "in-progress" ? "bg-amber-500" :
                        "bg-slate-700"
                      }`}>
                        {milestone.status === "completed" ? (
                          <CheckCircle2 className="h-6 w-6 text-white" />
                        ) : (
                          <Clock className="h-6 w-6 text-white" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                          <h4 className="text-white font-semibold">{milestone.name}</h4>
                          <span className="text-slate-400 text-sm">{milestone.date}</span>
                        </div>
                        <Progress 
                          value={milestone.status === "completed" ? 100 : milestone.status === "in-progress" ? 60 : 0} 
                          className="h-2"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="team" className="space-y-6">
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white text-2xl">Team Members</CardTitle>
                <CardDescription className="text-slate-400">
                  Workers assigned to this project
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {teamMembers.map((member, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-slate-700 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <Avatar className="h-12 w-12">
                          <AvatarImage src="https://mgx-backend-cdn.metadl.com/generate/images/158492/2026-02-06/775ba680-0bf1-494f-afd9-f88a7ed9c485.png" />
                          <AvatarFallback>{member.name.split(" ").map(n => n[0]).join("")}</AvatarFallback>
                        </Avatar>
                        <div>
                          <h4 className="text-white font-semibold">{member.name}</h4>
                          <p className="text-slate-400 text-sm">{member.role}</p>
                        </div>
                      </div>
                      <Badge className={member.status === "active" ? "bg-emerald-500" : "bg-slate-500"}>
                        {member.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="communication" className="space-y-6">
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white text-2xl">Project Communication</CardTitle>
                <CardDescription className="text-slate-400">
                  Messages and updates from team members
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  <div className="flex space-x-3">
                    <Avatar>
                      <AvatarFallback>MJ</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 bg-slate-700 rounded-lg p-3">
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-white font-semibold">Mike Johnson</span>
                        <span className="text-slate-400 text-xs">2 hours ago</span>
                      </div>
                      <p className="text-slate-300 text-sm">Foundation inspection completed. Everything looks good, moving to next phase.</p>
                    </div>
                  </div>
                  
                  <div className="flex space-x-3">
                    <Avatar>
                      <AvatarFallback>SC</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 bg-slate-700 rounded-lg p-3">
                      <div className="flex justify-between items-start mb-1">
                        <span className="text-white font-semibold">Sarah Chen</span>
                        <span className="text-slate-400 text-xs">5 hours ago</span>
                      </div>
                      <p className="text-slate-300 text-sm">Updated structural drawings uploaded to files section.</p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-700 pt-4">
                  <Textarea
                    placeholder="Type your message..."
                    className="bg-slate-700 border-slate-600 text-white mb-3"
                  />
                  <Button className="bg-blue-500 hover:bg-blue-600">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Send Message
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="files" className="space-y-6">
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white text-2xl">Project Files</CardTitle>
                <CardDescription className="text-slate-400">
                  Blueprints, documents, and project resources
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button className="bg-blue-500 hover:bg-blue-600">
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Files
                </Button>

                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-500 rounded flex items-center justify-center">
                        <FileText className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <p className="text-white font-medium">Architectural Plans.pdf</p>
                        <p className="text-slate-400 text-sm">Updated 2 days ago • 12.5 MB</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" className="border-slate-600 text-white hover:bg-slate-600">
                      Download
                    </Button>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-emerald-500 rounded flex items-center justify-center">
                        <FileText className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <p className="text-white font-medium">Structural Drawings.dwg</p>
                        <p className="text-slate-400 text-sm">Updated 5 hours ago • 8.2 MB</p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" className="border-slate-600 text-white hover:bg-slate-600">
                      Download
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}