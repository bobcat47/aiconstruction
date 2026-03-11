import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DollarSign, Briefcase, Star, TrendingUp } from "lucide-react";
import Navbar from "@/components/Navbar";
import StatsCard from "@/components/StatsCard";
import ProjectCard from "@/components/ProjectCard";

export default function WorkerPortal() {
  const availableJobs = [
    {
      title: "Commercial Building Project",
      description: "Need experienced electricians for large-scale commercial installation",
      location: "Los Angeles, CA",
      budget: "$75/hr",
      deadline: "3 months",
      workersNeeded: 8,
      status: "open" as const,
    },
    {
      title: "Residential Development",
      description: "Seeking carpenters for custom home construction",
      location: "Austin, TX",
      budget: "$65/hr",
      deadline: "6 months",
      workersNeeded: 12,
      status: "open" as const,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-900">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Worker Portal</h1>
          <p className="text-slate-400">Find projects and manage your construction career</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Active Jobs"
            value="3"
            icon={Briefcase}
            trend="1 new this week"
            trendUp={true}
          />
          <StatsCard
            title="Total Earnings"
            value="$24,500"
            icon={DollarSign}
            trend="15% from last month"
            trendUp={true}
          />
          <StatsCard
            title="Rating"
            value="4.8"
            icon={Star}
            trend="Based on 47 reviews"
            trendUp={true}
          />
          <StatsCard
            title="Projects Completed"
            value="28"
            icon={TrendingUp}
            trend="5 this month"
            trendUp={true}
          />
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="jobs" className="space-y-6">
          <TabsList className="bg-slate-800 border border-slate-700">
            <TabsTrigger value="jobs" className="data-[state=active]:bg-blue-500">
              Available Jobs
            </TabsTrigger>
            <TabsTrigger value="applications" className="data-[state=active]:bg-blue-500">
              My Applications
            </TabsTrigger>
            <TabsTrigger value="profile" className="data-[state=active]:bg-blue-500">
              Profile
            </TabsTrigger>
          </TabsList>

          <TabsContent value="jobs" className="space-y-6">
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Filter Jobs</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label className="text-slate-300">Location</Label>
                    <Input
                      placeholder="City, State"
                      className="bg-slate-700 border-slate-600 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-300">Specialty</Label>
                    <Select>
                      <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                        <SelectValue placeholder="All" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-700 border-slate-600">
                        <SelectItem value="all">All Specialties</SelectItem>
                        <SelectItem value="electrician">Electrician</SelectItem>
                        <SelectItem value="plumber">Plumber</SelectItem>
                        <SelectItem value="carpenter">Carpenter</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-300">Pay Rate</Label>
                    <Select>
                      <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                        <SelectValue placeholder="Any" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-700 border-slate-600">
                        <SelectItem value="any">Any Rate</SelectItem>
                        <SelectItem value="50">$50+/hr</SelectItem>
                        <SelectItem value="75">$75+/hr</SelectItem>
                        <SelectItem value="100">$100+/hr</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end">
                    <Button className="w-full bg-blue-500 hover:bg-blue-600">
                      Apply Filters
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-6">
              {availableJobs.map((job, index) => (
                <ProjectCard key={index} {...job} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="applications" className="space-y-6">
            <h2 className="text-2xl font-semibold text-white">My Applications</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <ProjectCard
                title="Downtown Office Complex"
                description="Applied 3 days ago - Status: Under Review"
                location="San Francisco, CA"
                budget="$85/hr"
                deadline="Dec 2026"
                workersNeeded={45}
                status="in-progress"
              />
            </div>
          </TabsContent>

          <TabsContent value="profile" className="space-y-6">
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white text-2xl">Worker Profile</CardTitle>
                <CardDescription className="text-slate-400">
                  Update your professional information
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="full-name" className="text-slate-300">Full Name</Label>
                    <Input
                      id="full-name"
                      defaultValue="John Smith"
                      className="bg-slate-700 border-slate-600 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-slate-300">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      defaultValue="john.smith@example.com"
                      className="bg-slate-700 border-slate-600 text-white"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="specialty" className="text-slate-300">Specialty</Label>
                    <Select defaultValue="electrician">
                      <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-700 border-slate-600">
                        <SelectItem value="electrician">Electrician</SelectItem>
                        <SelectItem value="plumber">Plumber</SelectItem>
                        <SelectItem value="carpenter">Carpenter</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="experience" className="text-slate-300">Years of Experience</Label>
                    <Input
                      id="experience"
                      type="number"
                      defaultValue="15"
                      className="bg-slate-700 border-slate-600 text-white"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="location" className="text-slate-300">Location</Label>
                    <Input
                      id="location"
                      defaultValue="San Francisco, CA"
                      className="bg-slate-700 border-slate-600 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hourly-rate" className="text-slate-300">Hourly Rate</Label>
                    <Input
                      id="hourly-rate"
                      defaultValue="$85"
                      className="bg-slate-700 border-slate-600 text-white"
                    />
                  </div>
                </div>

                <Button className="w-full bg-blue-500 hover:bg-blue-600 text-lg py-6">
                  Save Profile
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}