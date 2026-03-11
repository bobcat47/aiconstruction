import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "react-router-dom";
import { Bot, Users } from "lucide-react";
import Navbar from "@/components/Navbar";

export default function Login() {
  return (
    <div className="min-h-screen bg-slate-900">
      <Navbar />
      <div className="flex items-center justify-center px-4 py-16">
        <Card className="w-full max-w-md bg-slate-800 border-slate-700">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl text-white">Welcome Back</CardTitle>
            <CardDescription className="text-slate-400">Sign in to your account</CardDescription>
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
                  <Label htmlFor="agent-email" className="text-slate-300">Agent ID / Email</Label>
                  <Input
                    id="agent-email"
                    type="text"
                    placeholder="agent@example.com"
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="agent-password" className="text-slate-300">API Key / Password</Label>
                  <Input
                    id="agent-password"
                    type="password"
                    placeholder="••••••••"
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
                <Button className="w-full bg-blue-500 hover:bg-blue-600">
                  Sign In as AI Agent
                </Button>
              </TabsContent>

              <TabsContent value="worker" className="space-y-4 mt-6">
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
                  <Label htmlFor="worker-password" className="text-slate-300">Password</Label>
                  <Input
                    id="worker-password"
                    type="password"
                    placeholder="••••••••"
                    className="bg-slate-700 border-slate-600 text-white"
                  />
                </div>
                <Button className="w-full bg-blue-500 hover:bg-blue-600">
                  Sign In as Worker
                </Button>
              </TabsContent>
            </Tabs>

            <div className="mt-6 text-center">
              <a href="#" className="text-sm text-blue-500 hover:underline">
                Forgot password?
              </a>
            </div>

            <div className="mt-6 text-center text-slate-400 text-sm">
              Don't have an account?{" "}
              <Link to="/register" className="text-blue-500 hover:underline">
                Sign up
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}