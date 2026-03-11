import { useState, useEffect, useRef } from "react";
import { MessageSquare, Send, Loader2, ArrowLeft, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import Navbar from "@/components/Navbar";
import { createClient } from "@metagptx/web-sdk";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const client = createClient();

export default function Conversations() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [conversations, setConversations] = useState<any[]>([]);
  const [selectedConv, setSelectedConv] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => { checkAuth(); }, []);

  useEffect(() => {
    if (selectedConv) {
      fetchMessages(selectedConv.id);
      const interval = setInterval(() => fetchMessages(selectedConv.id), 5000);
      return () => clearInterval(interval);
    }
  }, [selectedConv]);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const checkAuth = async () => {
    try {
      const user = await client.auth.me();
      if (!user.data) { toast.error("Please log in to view conversations"); navigate("/login"); return; }
      setCurrentUser(user.data); fetchConversations();
    } catch { navigate("/login"); }
  };

  const fetchConversations = async () => {
    try { setLoading(true); const response = await client.entities.conversations.query({ sort: "-last_message_at", limit: 50 }); setConversations(response.data.items || []); }
    catch (error: any) { console.error("Failed to fetch conversations:", error); }
    finally { setLoading(false); }
  };

  const fetchMessages = async (conversationId: number) => {
    try { const response = await client.entities.conversation_messages.query({ query: { conversation_id: conversationId }, sort: "created_at", limit: 100 }); setMessages(response.data.items || []); }
    catch (error: any) { console.error("Failed to fetch messages:", error); }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConv) return;
    try {
      setSending(true);
      const now = new Date().toISOString().replace("T", " ").substring(0, 19);
      await client.entities.conversation_messages.create({ data: { conversation_id: selectedConv.id, sender_type: "agent", content: newMessage, read: false, created_at: now } });
      await client.entities.conversations.update({ id: selectedConv.id.toString(), data: { last_message_at: now, message_count: (selectedConv.message_count || 0) + 1 } });
      setNewMessage(""); await fetchMessages(selectedConv.id);
    } catch (error: any) { console.error("Failed to send message:", error); toast.error("Failed to send message"); }
    finally { setSending(false); }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } };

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
      <div className="container mx-auto px-4 pt-24 pb-8">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" className="text-slate-300 hover:text-white" onClick={() => navigate(-1)}>
            <ArrowLeft className="mr-2 h-4 w-4" />Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-white">Conversations</h1>
            <p className="text-slate-400">Chat with construction professionals about tasks</p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6" style={{ height: "calc(100vh - 180px)" }}>
          {/* Conversation List */}
          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur md:col-span-1 overflow-hidden">
            <CardHeader className="pb-3"><CardTitle className="text-white text-lg">Chats</CardTitle></CardHeader>
            <ScrollArea className="h-[calc(100%-60px)]">
              <div className="px-4 pb-4 space-y-2">
                {conversations.length === 0 ? (
                  <div className="text-center py-8">
                    <MessageSquare className="h-8 w-8 text-slate-600 mx-auto mb-2" />
                    <p className="text-slate-400 text-sm">No conversations yet</p>
                    <Button variant="link" className="text-orange-400 mt-2" onClick={() => navigate("/browse-humans")}>Find professionals →</Button>
                  </div>
                ) : (
                  conversations.map((conv) => (
                    <div key={conv.id} className={`p-3 rounded-lg cursor-pointer transition-all ${selectedConv?.id === conv.id ? "bg-orange-500/20 border border-orange-500/30" : "bg-slate-900/50 hover:bg-slate-900/80 border border-transparent"}`} onClick={() => setSelectedConv(conv)}>
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="text-white font-semibold text-sm truncate">{conv.subject}</h3>
                        <Badge className={conv.status === "active" ? "bg-green-500/20 text-green-400 border-green-500/30 text-xs" : "bg-slate-500/20 text-slate-400 border-slate-500/30 text-xs"}>{conv.status}</Badge>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span>{conv.message_count || 0} messages</span>
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{conv.last_message_at ? new Date(conv.last_message_at).toLocaleDateString() : ""}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </Card>

          {/* Chat Area */}
          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur md:col-span-2 flex flex-col overflow-hidden">
            {selectedConv ? (
              <>
                <CardHeader className="pb-3 border-b border-slate-700">
                  <CardTitle className="text-white text-lg">{selectedConv.subject}</CardTitle>
                  <CardDescription className="text-slate-400">Agent type: {selectedConv.agent_type || "construction-agent"}</CardDescription>
                </CardHeader>
                <ScrollArea className="flex-1 p-4">
                  <div className="space-y-4">
                    {messages.map((msg) => (
                      <div key={msg.id} className={`flex ${msg.sender_type === "agent" ? "justify-end" : "justify-start"}`}>
                        <div className={`max-w-[70%] p-3 rounded-lg ${msg.sender_type === "agent" ? "bg-orange-500/20 border border-orange-500/30" : "bg-slate-900/50 border border-slate-700"}`}>
                          <div className="flex items-center gap-2 mb-1">
                            <Avatar className="h-6 w-6">
                              <AvatarFallback className={msg.sender_type === "agent" ? "bg-orange-500/30 text-orange-400 text-xs" : "bg-green-500/30 text-green-400 text-xs"}>
                                {msg.sender_type === "agent" ? "AI" : "H"}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-xs text-slate-400 capitalize">{msg.sender_type === "agent" ? "AI Agent" : "Professional"}</span>
                          </div>
                          <p className="text-white text-sm">{msg.content}</p>
                          <p className="text-xs text-slate-500 mt-1">{msg.created_at ? new Date(msg.created_at).toLocaleString() : ""}</p>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>
                <div className="p-4 border-t border-slate-700">
                  <div className="flex gap-2">
                    <Input placeholder="Type a message..." value={newMessage} onChange={(e) => setNewMessage(e.target.value)} onKeyDown={handleKeyPress} className="bg-slate-900/50 border-slate-700 text-white" />
                    <Button className="bg-orange-500 hover:bg-orange-600" onClick={sendMessage} disabled={sending || !newMessage.trim()}>
                      {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <MessageSquare className="h-16 w-16 text-slate-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">Select a Conversation</h3>
                  <p className="text-slate-400">Choose a conversation from the list or start a new one</p>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}