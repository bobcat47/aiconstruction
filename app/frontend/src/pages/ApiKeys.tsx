import { useState, useEffect } from "react";
import { Key, Plus, Trash2, Loader2, Copy, Check, AlertTriangle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import Navbar from "@/components/Navbar";
import { createClient } from "@metagptx/web-sdk";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const client = createClient();

function generateApiKey(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let key = "abh_";
  for (let i = 0; i < 32; i++) key += chars.charAt(Math.floor(Math.random() * chars.length));
  return key;
}

function hashKey(key: string): string {
  let hash = 0;
  for (let i = 0; i < key.length; i++) { const char = key.charCodeAt(i); hash = ((hash << 5) - hash) + char; hash |= 0; }
  return Math.abs(hash).toString(36);
}

export default function ApiKeys() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [apiKeys, setApiKeys] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [createDialog, setCreateDialog] = useState(false);
  const [newKeyDialog, setNewKeyDialog] = useState(false);
  const [newKeyValue, setNewKeyValue] = useState("");
  const [keyName, setKeyName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => { checkAuth(); }, []);

  const checkAuth = async () => {
    try {
      const user = await client.auth.me();
      if (!user.data) { toast.error("Please log in to manage API keys"); navigate("/login"); return; }
      setCurrentUser(user.data); fetchApiKeys();
    } catch { navigate("/login"); }
  };

  const fetchApiKeys = async () => {
    try { setLoading(true); const response = await client.entities.api_keys.query({ sort: "-created_at", limit: 10 }); setApiKeys(response.data.items || []); }
    catch (error: any) { console.error("Failed to fetch API keys:", error); }
    finally { setLoading(false); }
  };

  const createApiKey = async () => {
    if (!keyName.trim()) { toast.error("Please enter a key name"); return; }
    const activeKeys = apiKeys.filter((k) => k.status === "active");
    if (activeKeys.length >= 3) { toast.error("Maximum 3 active API keys allowed. Revoke an existing key first."); return; }
    try {
      setSubmitting(true);
      const rawKey = generateApiKey();
      const now = new Date().toISOString().replace("T", " ").substring(0, 19);
      await client.entities.api_keys.create({ data: { key_name: keyName, key_prefix: rawKey.substring(0, 12), key_hash: hashKey(rawKey), status: "active", last_used_at: now, created_at: now } });
      setNewKeyValue(rawKey); setCreateDialog(false); setNewKeyDialog(true); setKeyName(""); fetchApiKeys();
    } catch (error: any) { console.error("Failed to create API key:", error); toast.error("Failed to create API key"); }
    finally { setSubmitting(false); }
  };

  const revokeKey = async (keyId: number) => {
    try { await client.entities.api_keys.update({ id: keyId.toString(), data: { status: "revoked" } }); toast.success("API key revoked"); fetchApiKeys(); }
    catch (error: any) { console.error("Failed to revoke key:", error); toast.error("Failed to revoke API key"); }
  };

  const copyKey = () => { navigator.clipboard.writeText(newKeyValue); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <Navbar /><div className="flex items-center justify-center h-screen"><Loader2 className="h-12 w-12 text-orange-400 animate-spin" /></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Navbar />
      <div className="container mx-auto px-4 pt-24 pb-20 max-w-3xl">
        <Button variant="ghost" className="mb-6 text-slate-300 hover:text-white" onClick={() => navigate(-1)}>
          <ArrowLeft className="mr-2 h-4 w-4" />Back
        </Button>
        <div className="flex items-center justify-between mb-8">
          <div>
            <Badge className="mb-2 bg-green-500/20 text-green-400 border-green-500/30">API Keys</Badge>
            <h1 className="text-4xl font-bold text-white">Manage API Keys</h1>
            <p className="text-slate-400 mt-2">Create and manage API keys for AI BuildHub MCP integration</p>
          </div>
          <Button className="bg-orange-500 hover:bg-orange-600" onClick={() => setCreateDialog(true)}>
            <Plus className="mr-2 h-4 w-4" />Create Key
          </Button>
        </div>

        {apiKeys.length === 0 ? (
          <Card className="border-slate-700 bg-slate-800/50">
            <CardContent className="p-12 text-center">
              <Key className="h-12 w-12 text-slate-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No API Keys</h3>
              <p className="text-slate-400 mb-4">Create your first API key to start using the MCP integration</p>
              <Button className="bg-orange-500 hover:bg-orange-600" onClick={() => setCreateDialog(true)}><Plus className="mr-2 h-4 w-4" />Create API Key</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {apiKeys.map((key) => (
              <Card key={key.id} className="border-slate-700 bg-slate-800/50">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-slate-900/50 rounded-lg">
                        <Key className={`h-5 w-5 ${key.status === "active" ? "text-green-400" : "text-slate-500"}`} />
                      </div>
                      <div>
                        <h3 className="text-white font-semibold">{key.key_name}</h3>
                        <div className="flex items-center gap-3 text-sm text-slate-400">
                          <code className="font-mono">{key.key_prefix}...****</code>
                          <span>Created: {new Date(key.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className={key.status === "active" ? "bg-green-500/20 text-green-400 border-green-500/30" : "bg-red-500/20 text-red-400 border-red-500/30"}>{key.status}</Badge>
                      {key.status === "active" && (
                        <Button size="sm" variant="ghost" className="text-red-400 hover:text-red-300 hover:bg-red-500/10" onClick={() => revokeKey(key.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <Card className="border-slate-700 bg-slate-800/50 mt-8">
          <CardContent className="p-6">
            <h3 className="text-white font-semibold mb-2">API Key Limits</h3>
            <ul className="text-slate-300 text-sm space-y-1">
              <li>• Maximum 3 active API keys per account</li>
              <li>• Keys start with <code className="text-green-400">abh_</code></li>
              <li>• Revoked keys cannot be reactivated</li>
              <li>• Keys are only shown once upon creation</li>
            </ul>
          </CardContent>
        </Card>
      </div>

      <Dialog open={createDialog} onOpenChange={setCreateDialog}>
        <DialogContent className="bg-slate-800 border-slate-700 text-white">
          <DialogHeader>
            <DialogTitle>Create API Key</DialogTitle>
            <DialogDescription className="text-slate-400">Give your key a descriptive name</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Key Name <span className="text-red-400">*</span></Label>
              <Input placeholder="e.g., Production MCP Server" value={keyName} onChange={(e) => setKeyName(e.target.value)} className="bg-slate-900/50 border-slate-700" />
            </div>
            <div className="flex gap-4">
              <Button variant="outline" className="flex-1 border-slate-700" onClick={() => setCreateDialog(false)}>Cancel</Button>
              <Button className="flex-1 bg-orange-500 hover:bg-orange-600" onClick={createApiKey} disabled={submitting}>
                {submitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Creating...</> : "Create Key"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={newKeyDialog} onOpenChange={setNewKeyDialog}>
        <DialogContent className="bg-slate-800 border-slate-700 text-white">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><Check className="h-5 w-5 text-green-400" />API Key Created</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-orange-500/10 border border-orange-500/30 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-5 w-5 text-orange-400 shrink-0 mt-0.5" />
                <p className="text-orange-400 text-sm">Copy your API key now. It won't be shown again!</p>
              </div>
            </div>
            <div className="relative">
              <Input readOnly value={newKeyValue} className="bg-slate-950 border-slate-700 text-green-400 font-mono pr-20" />
              <Button size="sm" className="absolute right-1 top-1 bg-orange-500 hover:bg-orange-600" onClick={copyKey}>
                {copied ? <><Check className="h-3 w-3 mr-1" />Copied</> : <><Copy className="h-3 w-3 mr-1" />Copy</>}
              </Button>
            </div>
            <Button className="w-full" onClick={() => setNewKeyDialog(false)}>Done</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}