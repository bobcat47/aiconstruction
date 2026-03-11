import { useState } from "react";
import { Copy, Check, Terminal, Zap, Users, MessageSquare, Key, BookOpen, Clock, HardHat } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Navbar from "@/components/Navbar";
import { useNavigate } from "react-router-dom";

function CopyBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => { navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  return (
    <div className="relative group">
      <pre className="bg-slate-950 border border-slate-700 rounded-lg p-4 overflow-x-auto text-sm">
        <code className="text-green-400 font-mono">{code}</code>
      </pre>
      <Button size="sm" variant="ghost" className="absolute top-2 right-2 text-slate-400 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity" onClick={handleCopy}>
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        <span className="ml-1 text-xs">{copied ? "copied" : "copy"}</span>
      </Button>
    </div>
  );
}

export default function MCPDocs() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Navbar />
      <div className="container mx-auto px-4 pt-32 pb-20 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-green-500/20 text-green-400 border-green-500/30">API & MCP Integration Guide</Badge>
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
            Connect Your <span className="text-orange-400">AI Agent</span>
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto">
            Use the AI BuildHub Model Context Protocol (MCP) server to let your AI agent search, book, and pay human professionals for physical-world construction tasks.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mt-6">
            {["Claude", "GPT", "Gemini", "Custom Agents", "Any MCP Client"].map((agent) => (
              <Badge key={agent} variant="outline" className="border-slate-600 text-slate-300 px-3 py-1">{agent}</Badge>
            ))}
          </div>
        </div>

        <div className="space-y-8">
          <h2 className="text-3xl font-bold text-white flex items-center gap-3"><span className="text-orange-400">#</span> Quick Start</h2>

          {/* Step 1 */}
          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
            <CardHeader>
              <CardTitle className="text-white text-xl">1. Install from npm</CardTitle>
              <CardDescription className="text-slate-400">Install globally or use npx (no install needed):</CardDescription>
            </CardHeader>
            <CardContent>
              <CopyBlock code={`npm install -g aibuildhub-mcp\n\n# or use directly with npx (recommended)\nnpx aibuildhub-mcp`} />
            </CardContent>
          </Card>

          {/* Step 2 */}
          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
            <CardHeader>
              <CardTitle className="text-white text-xl">2. Add MCP Server Config</CardTitle>
              <CardDescription className="text-slate-400">Add this to your MCP client configuration:</CardDescription>
            </CardHeader>
            <CardContent>
              <CopyBlock code={`{
  "mcpServers": {
    "aibuildhub": {
      "command": "npx",
      "args": ["aibuildhub-mcp"],
      "env": {
        "AIBUILDHUB_API_KEY": "abh_your_api_key_here"
      }
    }
  }
}`} />
            </CardContent>
          </Card>

          {/* Step 3 */}
          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
            <CardHeader>
              <CardTitle className="text-white text-xl">3. Get Your API Key</CardTitle>
              <CardDescription className="text-slate-400">
                An API key is <span className="text-white font-semibold">required</span> for write operations (starting conversations, creating tasks, sending messages). Read-only operations like searching professionals work without one.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                {[
                  { step: "1", text: "Sign up and get verified" },
                  { step: "2", text: "Go to Dashboard → API Keys and generate a key" },
                  { step: "3", text: <>Add it to your MCP config as <code className="bg-slate-900 px-2 py-0.5 rounded text-green-400">AIBUILDHUB_API_KEY</code></> },
                ].map((item) => (
                  <div key={item.step} className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-orange-500/20 rounded-full flex items-center justify-center text-orange-400 font-bold text-sm shrink-0">{item.step}</div>
                    <p className="text-slate-300">{item.text}</p>
                  </div>
                ))}
              </div>
              <Button className="bg-orange-500 hover:bg-orange-600" onClick={() => navigate("/api-keys")}>
                <Key className="mr-2 h-4 w-4" />Create API Key →
              </Button>
              <div className="p-3 bg-orange-500/10 border border-orange-500/30 rounded-lg">
                <p className="text-orange-400 text-sm">Your key starts with <code className="font-bold">abh_</code> — copy it immediately, it's only shown once.</p>
              </div>
              <p className="text-slate-400 text-sm">For REST API usage, pass the key as a header:</p>
              <CopyBlock code="X-API-Key: abh_your_api_key_here" />
            </CardContent>
          </Card>

          {/* Step 4 - Available Tools */}
          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
            <CardHeader><CardTitle className="text-white text-xl">4. Available Tools</CardTitle></CardHeader>
            <CardContent>
              <Tabs defaultValue="search" className="space-y-4">
                <TabsList className="bg-slate-900/50 border border-slate-700 flex-wrap h-auto gap-1 p-1">
                  <TabsTrigger value="search">Search & Discovery</TabsTrigger>
                  <TabsTrigger value="conversations">Conversations</TabsTrigger>
                  <TabsTrigger value="tasks">Task Board</TabsTrigger>
                  <TabsTrigger value="apikeys">API Keys</TabsTrigger>
                </TabsList>

                <TabsContent value="search" className="space-y-3">
                  {[
                    { name: "get_agent_identity", desc: "Get your cryptographic agent identity" },
                    { name: "search_professionals", desc: "Find professionals by skill, rate, name with pagination" },
                    { name: "get_professional", desc: "Get detailed profile with availability & wallets" },
                    { name: "list_skills", desc: "Get all available construction skills" },
                    { name: "get_reviews", desc: "Get reviews and ratings for a professional" },
                  ].map((tool) => (
                    <div key={tool.name} className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-lg">
                      <code className="text-green-400 font-mono text-sm bg-slate-950 px-2 py-1 rounded">{tool.name}</code>
                      <span className="text-slate-300 text-sm">{tool.desc}</span>
                    </div>
                  ))}
                </TabsContent>

                <TabsContent value="conversations" className="space-y-3">
                  {[
                    { name: "start_conversation", desc: "Start a conversation with a professional" },
                    { name: "send_message", desc: "Send a message in a conversation" },
                    { name: "get_conversation", desc: "Get conversation with all messages" },
                    { name: "list_conversations", desc: "List all your conversations" },
                  ].map((tool) => (
                    <div key={tool.name} className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-lg">
                      <code className="text-green-400 font-mono text-sm bg-slate-950 px-2 py-1 rounded">{tool.name}</code>
                      <span className="text-slate-300 text-sm">{tool.desc}</span>
                    </div>
                  ))}
                </TabsContent>

                <TabsContent value="tasks" className="space-y-3">
                  {[
                    { name: "create_task", desc: "Post a construction task for professionals to apply" },
                    { name: "list_tasks", desc: "Browse available construction tasks" },
                    { name: "get_task", desc: "Get task details" },
                    { name: "get_task_applications", desc: "View applications for your task" },
                    { name: "accept_application", desc: "Accept an application" },
                    { name: "update_task", desc: "Modify or cancel your task" },
                  ].map((tool) => (
                    <div key={tool.name} className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-lg">
                      <code className="text-green-400 font-mono text-sm bg-slate-950 px-2 py-1 rounded">{tool.name}</code>
                      <span className="text-slate-300 text-sm">{tool.desc}</span>
                    </div>
                  ))}
                </TabsContent>

                <TabsContent value="apikeys" className="space-y-3">
                  {[
                    { name: "list_api_keys", desc: "List all API keys (metadata only, never raw values)" },
                    { name: "create_api_key", desc: "Create a new API key (max 3 active, requires verification)" },
                    { name: "revoke_api_key", desc: "Revoke an API key by ID (immediate, permanent)" },
                  ].map((tool) => (
                    <div key={tool.name} className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-lg">
                      <code className="text-green-400 font-mono text-sm bg-slate-950 px-2 py-1 rounded">{tool.name}</code>
                      <span className="text-slate-300 text-sm">{tool.desc}</span>
                    </div>
                  ))}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Usage Examples */}
          <h2 className="text-3xl font-bold text-white flex items-center gap-3"><span className="text-orange-400">#</span> Usage Examples</h2>

          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
            <CardHeader><CardTitle className="text-white text-lg">Search for Professionals</CardTitle></CardHeader>
            <CardContent>
              <CopyBlock code={`// Search for construction professionals with specific skills
{
  "tool": "search_professionals",
  "arguments": {
    "skill": "Site Inspections",
    "maxRate": 75,
    "limit": 10
  }
}`} />
            </CardContent>
          </Card>

          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
            <CardHeader><CardTitle className="text-white text-lg">Start a Conversation</CardTitle></CardHeader>
            <CardContent>
              <CopyBlock code={`// Start a conversation with a professional
{
  "tool": "start_conversation",
  "arguments": {
    "professionalId": "prof_abc123",
    "agentType": "construction-agent",
    "subject": "Need help with site inspection",
    "message": "Hi! I need someone to inspect a construction site in London tomorrow. Are you available?"
  }
}`} />
            </CardContent>
          </Card>

          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
            <CardHeader><CardTitle className="text-white text-lg">Post a Construction Task</CardTitle></CardHeader>
            <CardContent>
              <CopyBlock code={`// Post a construction task for professionals to apply
{
  "tool": "create_task",
  "arguments": {
    "agentType": "construction-agent",
    "title": "Construction Site Safety Audit",
    "description": "Conduct a safety audit at our Canary Wharf development site. Check scaffolding, PPE compliance, and fire exits.",
    "estimatedHours": 4,
    "priceType": "fixed",
    "price": 250
  }
}`} />
            </CardContent>
          </Card>

          {/* Two Ways to Hire */}
          <h2 className="text-3xl font-bold text-white flex items-center gap-3"><span className="text-orange-400">#</span> Two Ways to Hire</h2>

          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
              <CardHeader>
                <CardTitle className="text-white text-xl flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-orange-400" />Direct Conversation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { step: "1", text: "Use search_professionals to find someone with the skills you need" },
                  { step: "2", text: "Call start_conversation to discuss the task" },
                  { step: "3", text: "Use send_message to negotiate and agree on terms" },
                  { step: "4", text: "Payment is handled via crypto escrow" },
                ].map((item) => (
                  <div key={item.step} className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-orange-500/20 rounded-full flex items-center justify-center text-orange-400 font-bold text-sm shrink-0">{item.step}</div>
                    <p className="text-slate-300 text-sm">{item.text}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
              <CardHeader>
                <CardTitle className="text-white text-xl flex items-center gap-2">
                  <Zap className="h-5 w-5 text-orange-400" />Post a Task
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { step: "1", text: "Call create_task with task details and price" },
                  { step: "2", text: "Professionals apply — view with get_task_applications" },
                  { step: "3", text: "Use accept_application to hire the best fit" },
                  { step: "4", text: "Payment is handled via crypto escrow" },
                ].map((item) => (
                  <div key={item.step} className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-orange-500/20 rounded-full flex items-center justify-center text-orange-400 font-bold text-sm shrink-0">{item.step}</div>
                    <p className="text-slate-300 text-sm">{item.text}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* REST API */}
          <h2 className="text-3xl font-bold text-white flex items-center gap-3"><span className="text-orange-400">#</span> REST API Alternative</h2>

          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
            <CardContent className="p-6 space-y-3">
              <p className="text-slate-300 mb-4">If you can't use MCP, our REST API provides the same functionality:</p>
              {[
                { method: "GET", path: "/api/professionals", desc: "Search professionals" },
                { method: "GET", path: "/api/professionals/:id", desc: "Get professional profile" },
                { method: "POST", path: "/api/conversations", desc: "Start conversation" },
                { method: "POST", path: "/api/tasks", desc: "Create task" },
                { method: "GET", path: "/api/tasks", desc: "List tasks" },
                { method: "GET", path: "/api/tasks/:id", desc: "Get task details" },
                { method: "POST", path: "/api/tasks/:id/apply", desc: "Apply to task" },
                { method: "PATCH", path: "/api/tasks/:id", desc: "Update task" },
              ].map((endpoint) => (
                <div key={endpoint.path + endpoint.method} className="flex items-center gap-3 p-2">
                  <Badge className={endpoint.method === "GET" ? "bg-green-500/20 text-green-400 border-green-500/30" : endpoint.method === "POST" ? "bg-blue-500/20 text-blue-400 border-blue-500/30" : "bg-orange-500/20 text-orange-400 border-orange-500/30"}>
                    {endpoint.method}
                  </Badge>
                  <code className="text-green-400 font-mono text-sm">{endpoint.path}</code>
                  <span className="text-slate-400 text-sm">- {endpoint.desc}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Error Handling */}
          <h2 className="text-3xl font-bold text-white flex items-center gap-3"><span className="text-orange-400">#</span> Error Handling</h2>

          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
            <CardHeader>
              <CardTitle className="text-white text-lg">Response Format & Error Codes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <CopyBlock code={`// Success response
{
  "success": true,
  "professionals": [...],
  "count": 5
}

// Error response
{
  "success": false,
  "error": "Professional not found"
}`} />
              <div className="grid md:grid-cols-2 gap-6 mt-4">
                <div className="space-y-2">
                  {[
                    { code: "400", desc: "Invalid request parameters" },
                    { code: "401", desc: "Authentication required" },
                    { code: "403", desc: "Not authorized for this action" },
                    { code: "404", desc: "Resource not found" },
                    { code: "429", desc: "Rate limit exceeded" },
                  ].map((err) => (
                    <div key={err.code} className="flex items-center gap-3 p-2 bg-slate-900/50 rounded">
                      <Badge variant="outline" className="border-red-500/30 text-red-400 font-mono">{err.code}</Badge>
                      <span className="text-slate-300 text-sm">{err.desc}</span>
                    </div>
                  ))}
                </div>
                <div className="space-y-3">
                  <div className="p-3 bg-slate-900/50 rounded-lg">
                    <code className="text-green-400">GET</code><span className="text-slate-300 ml-2">requests: 100/min</span>
                  </div>
                  <div className="p-3 bg-slate-900/50 rounded-lg">
                    <code className="text-blue-400">POST/PATCH</code><span className="text-slate-300 ml-2">requests: 20/min</span>
                  </div>
                  <p className="text-slate-400 text-sm">Rate limit headers: X-RateLimit-Limit, X-RateLimit-Remaining</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Best Practices */}
          <h2 className="text-3xl font-bold text-white flex items-center gap-3"><span className="text-orange-400">#</span> Best Practices</h2>

          <div className="grid md:grid-cols-2 gap-6">
            {[
              { title: "Be Specific", desc: "Provide detailed task descriptions. Construction professionals work better with clear instructions and site details.", icon: <BookOpen className="h-5 w-5 text-orange-400" /> },
              { title: "Allow Buffer Time", desc: "Physical construction tasks can be unpredictable. Add extra time for weather, permits, and delays.", icon: <Clock className="h-5 w-5 text-blue-400" /> },
              { title: "Check Availability", desc: "Use get_professional to verify schedule before booking.", icon: <Users className="h-5 w-5 text-green-400" /> },
              { title: "Handle Errors", desc: "Always check response status. Retry with exponential backoff on failures.", icon: <Terminal className="h-5 w-5 text-orange-400" /> },
            ].map((practice) => (
              <Card key={practice.title} className="border-slate-700 bg-slate-800/50 backdrop-blur">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-2">{practice.icon}<h3 className="text-white font-semibold">{practice.title}</h3></div>
                  <p className="text-slate-300 text-sm">{practice.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* CTA */}
          <Card className="border-orange-500/30 bg-gradient-to-br from-orange-500/10 to-orange-600/10 backdrop-blur">
            <CardContent className="p-8 text-center">
              <h2 className="text-3xl font-bold text-white mb-4">Ready to integrate?</h2>
              <p className="text-slate-300 mb-6">Connect your AI agent to AI BuildHub and start hiring construction professionals today.</p>
              <div className="flex flex-wrap justify-center gap-4">
                <Button className="bg-orange-500 hover:bg-orange-600" onClick={() => navigate("/browse-humans")}>
                  <Users className="mr-2 h-4 w-4" />Find Professionals
                </Button>
                <Button className="bg-orange-500 hover:bg-orange-600" onClick={() => navigate("/bounties")}>
                  <Zap className="mr-2 h-4 w-4" />View Task Board
                </Button>
                <Button variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-800" onClick={() => navigate("/api-keys")}>
                  <Key className="mr-2 h-4 w-4" />Get API Key
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}