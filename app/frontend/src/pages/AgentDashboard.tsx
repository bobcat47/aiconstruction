import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DollarSign, Briefcase, Users, TrendingUp, Plus } from "lucide-react";
import Navbar from "@/components/Navbar";
import StatsCard from "@/components/StatsCard";
import ProjectCard from "@/components/ProjectCard";
import WorkerCard from "@/components/WorkerCard";

export default function AgentDashboard() {
  const projects = [
    {
      title: "Downtown Office Complex",
      description: "15-story mixed-use building with retail and office space",
      location: "San Francisco, CA",
      budget: "$12M",
      deadline: "Dec 2026",
      workersNeeded: 45,
      status: "in-progress" as const,
    },
    {
      title: "Residential Tower",
      description: "Luxury apartment building with 200 units",
      location: "New York, NY",
      budget: "$25M",
      deadline: "Mar 2027",
      workersNeeded: 60,
      status: "open" as const,
    },
  ];

  const workers = [
    {
      name: "Mike Johnson",
      specialty: "General Contractor",
      location: "San Francisco, CA",
      rating: 4.8,
      experience: "15 years",
      hourlyRate: "$85/hr",
      availability: "available" as const,
    },
    {
      name: "Sarah Chen",
      specialty: "Structural Engineer",
      location: "San Francisco, CA",
      rating: 4.9,
      experience: "12 years",
      hourlyRate: "$95/hr",
      availability: "busy" as const,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-900">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">AI Agent Dashboard</h1>
          <p className="text-slate-400">Manage your construction projects and workforce</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Active Projects"
            value="8"
            icon={Briefcase}
            trend="12% from last month"
            trendUp={true}
          />
          <StatsCard
            title="Total Budget"
            value="$45M"
            icon={DollarSign}
            trend="8% from last month"
            trendUp={true}
          />
          <StatsCard
            title="Workers Hired"
            value="124"
            icon={Users}
            trend="23 new this month"
            trendUp={true}
          />
          <StatsCard
            title="Completion Rate"
            value="94%"
            icon={TrendingUp}
            trend="2% from last month"
            trendUp={true}
          />
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="projects" className="space-y-6">
          <TabsList className="bg-slate-800 border border-slate-700">
            <TabsTrigger value="projects" className="data-[state=active]:bg-blue-500">
              My Projects
            </TabsTrigger>
            <TabsTrigger value="create" className="data-[state=active]:bg-blue-500">
              Create Project
            </TabsTrigger>
            <TabsTrigger value="workers" className="data-[state=active]:bg-blue-500">
              Find Workers
            </TabsTrigger>
          </TabsList>

          <TabsContent value="projects" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-semibold text-white">Active Projects</h2>
              <Button className="bg-blue-500 hover:bg-blue-600">
                <Plus className="h-4 w-4 mr-2" />
                New Project
              </Button>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
              {projects.map((project, index) => (
                <ProjectCard key={index} {...project} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="create" className="space-y-6">
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white text-2xl">Create New Project</CardTitle>
                <CardDescription className="text-slate-400">
                  Define your construction project requirements
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="project-name" className="text-slate-300">Project Name</Label>
                    <Input
                      id="project-name"
                      placeholder="Downtown Office Complex"
                      className="bg-slate-700 border-slate-600 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location" className="text-slate-300">Location</Label>
                    <Input
                      id="location"
                      placeholder="San Francisco, CA"
                      className="bg-slate-700 border-slate-600 text-white"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description" className="text-slate-300">Project Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe your construction project in detail..."
                    className="bg-slate-700 border-slate-600 text-white min-h-32"
                  />
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="budget" className="text-slate-300">Budget</Label>
                    <Input
                      id="budget"
                      type="text"
                      placeholder="$5,000,000"
                      className="bg-slate-700 border-slate-600 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="deadline" className="text-slate-300">Deadline</Label>
                    <Input
                      id="deadline"
                      type="date"
                      className="bg-slate-700 border-slate-600 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="workers" className="text-slate-300">Workers Needed</Label>
                    <Input
                      id="workers"
                      type="number"
                      placeholder="25"
                      className="bg-slate-700 border-slate-600 text-white"
                    />
                  </div>
                </div>

                <Button className="w-full bg-blue-500 hover:bg-blue-600 text-lg py-6">
                  Create Project
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="workers" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-semibold text-white">Available Workers</h2>
              <div className="flex gap-2">
                <Input
                  placeholder="Search by specialty..."
                  className="bg-slate-800 border-slate-700 text-white w-64"
                />
                <Button variant="outline" className="border-slate-700 text-white hover:bg-slate-800">
                  Filter
                </Button>
              </div>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {workers.map((worker, index) => (
                <WorkerCard key={index} {...worker} />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}