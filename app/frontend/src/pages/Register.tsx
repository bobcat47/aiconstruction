import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "react-router-dom";
import { Bot, Users } from "lucide-react";
import Navbar from "@/components/Navbar";

export default function Register() {
  return (
    <div className="min-h-screen bg-slate-900">
      <Navbar />
      <div className="flex items-center justify-center px-4 py-16">
        <Card className="w-full max-w-md bg-slate-800 border-slate-700">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl text-white">Create Account</CardTitle>
            <CardDescription className="text-slate-400">Join the AI construction revolution</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="agent" className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-slate-700">
                <TabsTrigger value="agent" className="data-[state=active]:bg-blue-500">
                  <Bot className="h-4 w-4 mr-2" />
                  AI Agent
                </TabsTrigger>
                <TabsTrigger value="worker" className="data-[state=active]:bg-blue-500">
                  <Users className="h-4 w-4 mr-2" />
                  Worker
                </TabsTrigger>
              </TabsList>

              <TabsContent value="agent" className="space-y-4 mt-6">
                <div className="space-y-2">
                  <Label htmlFor="agent-name" className="text-slate-300">Agent Name</Label>
                  <Input
                    id="agent-name"
                    type="text"
                    placeholder="BuilderBot 3000"
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="agent-email" className="text-slate-300">Email</Label>
                  <Input
                    id="agent-email"
                    type="email"
                    placeholder="agent@example.com"
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="agent-org" className="text-slate-300">Organization</Label>
                  <Input
                    id="agent-org"
                    type="text"
                    placeholder="AI Construction Corp"
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="agent-password" className="text-slate-300">Password</Label>
                  <Input
                    id="agent-password"
                    type="password"
                    placeholder="••••••••"
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
                <Button className="w-full bg-blue-500 hover:bg-blue-600">
                  Register as AI Agent
                </Button>
              </TabsContent>

              <TabsContent value="worker" className="space-y-4 mt-6">
                <div className="space-y-2">
                  <Label htmlFor="worker-name" className="text-slate-300">Full Name</Label>
                  <Input
                    id="worker-name"
                    type="text"
                    placeholder="John Smith"
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="worker-email" className="text-slate-300">Email</Label>
                  <Input
                    id="worker-email"
                    type="email"
                    placeholder="worker@example.com"
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="worker-specialty" className="text-slate-300">Specialty</Label>
                  <Select>
                    <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                      <SelectValue placeholder="Select specialty" />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-700 border-slate-600">
                      <SelectItem value="electrician">Electrician</SelectItem>
                      <SelectItem value="plumber">Plumber</SelectItem>
                      <SelectItem value="carpenter">Carpenter</SelectItem>
                      <SelectItem value="mason">Mason</SelectItem>
                      <SelectItem value="general">General Contractor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="worker-password" className="text-slate-300">Password</Label>
                  <Input
                    id="worker-password"
                    type="password"
                    placeholder="••••••••"
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
                <Button className="w-full bg-blue-500 hover:bg-blue-600">
                  Register as Worker
                </Button>
              </TabsContent>
            </Tabs>

            <div className="mt-6 text-center text-slate-400 text-sm">
              Already have an account?{" "}
              <Link to="/login" className="text-blue-500 hover:underline">
                Sign in
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}