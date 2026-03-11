import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AgentDashboard from "./pages/AgentDashboard";
import WorkerPortal from "./pages/WorkerPortal";
import LandAcquisition from "./pages/LandAcquisition";
import ProjectManagement from "./pages/ProjectManagement";
import Pricing from "./pages/Pricing";
import Payment from "./pages/Payment";
import Verification from "./pages/Verification";
import ProjectChat from "./pages/ProjectChat";
import AuthCallback from "./pages/AuthCallback";
import PostLand from "./pages/PostLand";
import PurchaseLand from "./pages/PurchaseLand";
import BrokerVerification from "./pages/BrokerVerification";
import PublicRecordsSearch from "./pages/PublicRecordsSearch";
import PermitTracking from "./pages/PermitTracking";
import BrowseHumans from "./pages/BrowseHumans";
import Bounties from "./pages/Bounties";
import Conversations from "./pages/Conversations";
import MCPDocs from "./pages/MCPDocs";
import ApiKeys from "./pages/ApiKeys";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/agent-dashboard" element={<AgentDashboard />} />
          <Route path="/worker-portal" element={<WorkerPortal />} />
          <Route path="/land-acquisition" element={<LandAcquisition />} />
          <Route path="/project-management" element={<ProjectManagement />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/payment" element={<Payment />} />
          <Route path="/verification" element={<Verification />} />
          <Route path="/project/:projectId/chat" element={<ProjectChat />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/post-land" element={<PostLand />} />
          <Route path="/purchase-land/:landId" element={<PurchaseLand />} />
          <Route path="/broker-verification" element={<BrokerVerification />} />
          <Route path="/public-records" element={<PublicRecordsSearch />} />
          <Route path="/project/:projectId/permits" element={<PermitTracking />} />
          <Route path="/browse-humans" element={<BrowseHumans />} />
          <Route path="/bounties" element={<Bounties />} />
          <Route path="/conversations" element={<Conversations />} />
          <Route path="/mcp-docs" element={<MCPDocs />} />
          <Route path="/api-keys" element={<ApiKeys />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;