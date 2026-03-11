import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Send, ArrowLeft, Loader2, User, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { createClient } from "@metagptx/web-sdk";
import Navbar from "@/components/Navbar";

const client = createClient();

interface Message {
  id: number;
  sender_id: string;
  sender_type: string;
  receiver_id: string;
  receiver_type: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

interface Project {
  id: number;
  title: string;
  description: string;
  status: string;
}

export default function ProjectChat() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [otherParty, setOtherParty] = useState<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (currentUser && projectId) {
      fetchProjectDetails();
      fetchMessages();
      const interval = setInterval(fetchMessages, 5000); // Poll every 5 seconds
      return () => clearInterval(interval);
    }
  }, [currentUser, projectId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const checkAuth = async () => {
    try {
      const user = await client.auth.me();
      if (!user.data) {
        navigate("/login");
        return;
      }
      setCurrentUser(user.data);
    } catch (error) {
      console.error("Auth error:", error);
      navigate("/login");
    }
  };

  const fetchProjectDetails = async () => {
    try {
      const response = await client.entities.projects.get({
        id: projectId!,
      });
      setProject(response.data);
      
      // Determine the other party in the conversation
      if (response.data.agent_id === currentUser.id) {
        // Current user is the agent, fetch worker details
        const workerResponse = await client.entities.workers.get({
          id: response.data.assigned_worker_id,
        });
        setOtherParty({ ...workerResponse.data, type: "worker" });
      } else {
        // Current user is the worker, fetch agent details (project creator)
        setOtherParty({ id: response.data.agent_id, type: "agent", name: "AI Agent" });
      }
    } catch (error: any) {
      console.error("Failed to fetch project:", error);
      toast.error("Failed to load project details");
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    try {
      const response = await client.entities.messages.query({
        query: { project_id: parseInt(projectId!) },
        sort: "created_at",
        limit: 100,
      });
      setMessages(response.data.items || []);
      
      // Mark messages as read
      const unreadMessages = response.data.items.filter(
        (msg: Message) => !msg.is_read && msg.receiver_id === currentUser.id
      );
      
      for (const msg of unreadMessages) {
        await client.entities.messages.update({
          id: msg.id.toString(),
          data: { is_read: true },
        });
      }
    } catch (error: any) {
      console.error("Failed to fetch messages:", error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !otherParty) return;

    try {
      setSending(true);
      const userType = project?.agent_id === currentUser.id ? "agent" : "worker";
      
      await client.entities.messages.create({
        data: {
          project_id: parseInt(projectId!),
          sender_id: currentUser.id,
          sender_type: userType,
          receiver_id: otherParty.id,
          receiver_type: otherParty.type,
          message: newMessage,
          is_read: false,
          created_at: new Date().toISOString().replace("T", " ").substring(0, 19),
        },
      });

      setNewMessage("");
      await fetchMessages();
    } catch (error: any) {
      console.error("Failed to send message:", error);
      toast.error("Failed to send message");
    } finally {
      setSending(false);
    }
  };

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <Navbar />
        <div className="flex items-center justify-center h-screen">
          <Loader2 className="h-12 w-12 text-orange-400 animate-spin" />
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <Navbar />
        <div className="container mx-auto px-4 pt-32">
          <p className="text-white text-center">Project not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Navbar />

      <div className="container mx-auto px-4 pt-24 pb-8">
        <Button
          variant="ghost"
          className="mb-6 text-slate-300 hover:text-white"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>

        <Card className="border-slate-700 bg-slate-800/50 backdrop-blur h-[calc(100vh-200px)] flex flex-col">
          <CardHeader className="border-b border-slate-700">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-white text-2xl">{project.title}</CardTitle>
                <p className="text-slate-400 text-sm mt-1">
                  Chat with {otherParty?.type === "worker" ? otherParty.name : "AI Agent"}
                </p>
              </div>
              <Badge
                className={
                  project.status === "active"
                    ? "bg-green-500/20 text-green-400 border-green-500/30"
                    : project.status === "completed"
                    ? "bg-blue-500/20 text-blue-400 border-blue-500/30"
                    : "bg-orange-500/20 text-orange-400 border-orange-500/30"
                }
              >
                {project.status}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="flex-1 flex flex-col p-0">
            <ScrollArea className="flex-1 p-6" ref={scrollRef}>
              <div className="space-y-4">
                {messages.length === 0 ? (
                  <div className="text-center text-slate-400 py-12">
                    <p>No messages yet. Start the conversation!</p>
                  </div>
                ) : (
                  messages.map((message) => {
                    const isCurrentUser = message.sender_id === currentUser.id;
                    return (
                      <div
                        key={message.id}
                        className={`flex gap-3 ${isCurrentUser ? "flex-row-reverse" : "flex-row"}`}
                      >
                        <Avatar className="h-10 w-10 shrink-0">
                          <AvatarFallback
                            className={
                              message.sender_type === "agent"
                                ? "bg-purple-500/20 text-purple-400"
                                : "bg-blue-500/20 text-blue-400"
                            }
                          >
                            {message.sender_type === "agent" ? (
                              <Bot className="h-5 w-5" />
                            ) : (
                              <User className="h-5 w-5" />
                            )}
                          </AvatarFallback>
                        </Avatar>

                        <div
                          className={`flex flex-col max-w-[70%] ${
                            isCurrentUser ? "items-end" : "items-start"
                          }`}
                        >
                          <div
                            className={`rounded-lg p-3 ${
                              isCurrentUser
                                ? "bg-orange-500/20 text-white"
                                : "bg-slate-700/50 text-slate-200"
                            }`}
                          >
                            <p className="text-sm whitespace-pre-wrap break-words">
                              {message.message}
                            </p>
                          </div>
                          <span className="text-xs text-slate-500 mt-1">
                            {new Date(message.created_at).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </ScrollArea>

            <div className="border-t border-slate-700 p-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Type your message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="bg-slate-900/50 border-slate-700 text-white"
                  disabled={sending}
                />
                <Button
                  onClick={sendMessage}
                  disabled={sending || !newMessage.trim()}
                  className="bg-orange-500 hover:bg-orange-600"
                >
                  {sending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                Press Enter to send, Shift + Enter for new line
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}