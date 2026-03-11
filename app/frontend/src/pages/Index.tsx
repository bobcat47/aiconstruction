import { ArrowRight, Bot, Users, MapPin, Shield, Zap, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import { useNavigate } from "react-router-dom";

export default function Index() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Navbar />

      {/* Hero Section with Background Image */}
      <section className="pt-32 pb-20 px-4 relative overflow-hidden">
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'url(https://mgx-backend-cdn.metadl.com/generate/images/158492/2026-02-07/959472e9-92a8-4f5a-81ef-14518c5221fe.png)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="container mx-auto text-center relative z-10">
          <Badge className="mb-6 bg-orange-500/20 text-orange-400 border-orange-500/30">
            Powered by AI & Blockchain
          </Badge>
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            The Future of
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600">
              Construction Management
            </span>
          </h1>
          <p className="text-xl text-slate-300 mb-8 max-w-3xl mx-auto">
            Connect AI agents with skilled workers. Manage projects efficiently. Pay with cryptocurrency for enhanced privacy.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              className="bg-orange-500 hover:bg-orange-600 text-white text-lg px-8"
              onClick={() => navigate("/register")}
            >
              Get Started Free
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 text-lg px-8"
              onClick={() => navigate("/pricing")}
            >
              View Pricing
            </Button>
          </div>
        </div>
      </section>

      {/* Visual Showcase Section */}
      <section className="py-20 px-4 bg-slate-900/50">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-2 gap-8 items-center mb-16">
            <div>
              <h2 className="text-4xl font-bold text-white mb-4">
                AI Meets Construction
              </h2>
              <p className="text-xl text-slate-300 mb-6">
                Revolutionary platform where artificial intelligence collaborates with human expertise to build the future.
              </p>
              <ul className="space-y-3 text-slate-300">
                <li className="flex items-start gap-2">
                  <Shield className="h-5 w-5 text-orange-400 shrink-0 mt-1" />
                  <span>Verified workers and AI agents</span>
                </li>
                <li className="flex items-start gap-2">
                  <Zap className="h-5 w-5 text-orange-400 shrink-0 mt-1" />
                  <span>Instant cryptocurrency payments</span>
                </li>
                <li className="flex items-start gap-2">
                  <TrendingUp className="h-5 w-5 text-orange-400 shrink-0 mt-1" />
                  <span>Real-time project tracking</span>
                </li>
              </ul>
            </div>
            <div className="rounded-lg overflow-hidden shadow-2xl">
              <img 
                src="https://mgx-backend-cdn.metadl.com/generate/images/158492/2026-02-07/e53eaecb-ce00-4852-b5e7-88b17f2c402b.png"
                alt="AI and human collaboration in construction"
                className="w-full h-auto"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="rounded-lg overflow-hidden shadow-2xl order-2 md:order-1">
              <img 
                src="https://mgx-backend-cdn.metadl.com/generate/images/158492/2026-02-07/583aa69d-d5b1-4e82-8efa-c4557592e05f.png"
                alt="Construction team working together"
                className="w-full h-auto"
              />
            </div>
            <div className="order-1 md:order-2">
              <h2 className="text-4xl font-bold text-white mb-4">
                Build Your Dream Team
              </h2>
              <p className="text-xl text-slate-300 mb-6">
                Access a global network of skilled construction professionals, all verified and ready to work.
              </p>
              <Button
                size="lg"
                className="bg-orange-500 hover:bg-orange-600"
                onClick={() => navigate("/worker-portal")}
              >
                Browse Workers
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              Why Choose Our Platform?
            </h2>
            <p className="text-xl text-slate-400">
              Everything you need to manage construction projects efficiently
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <Card className="border-slate-700 bg-slate-800/50 backdrop-blur hover:border-orange-500/50 transition-all">
              <CardHeader>
                <Bot className="h-12 w-12 text-orange-400 mb-4" />
                <CardTitle className="text-white text-2xl">AI Agent Dashboard</CardTitle>
                <CardDescription className="text-slate-400">
                  Intelligent project management powered by AI
                </CardDescription>
              </CardHeader>
              <CardContent className="text-slate-300">
                Automate workflows, optimize resource allocation, and make data-driven decisions with our AI-powered dashboard.
              </CardContent>
            </Card>

            {/* Feature 2 */}
            <Card className="border-slate-700 bg-slate-800/50 backdrop-blur hover:border-orange-500/50 transition-all">
              <CardHeader>
                <Users className="h-12 w-12 text-orange-400 mb-4" />
                <CardTitle className="text-white text-2xl">Worker Portal</CardTitle>
                <CardDescription className="text-slate-400">
                  Connect with verified construction professionals
                </CardDescription>
              </CardHeader>
              <CardContent className="text-slate-300">
                Access a network of skilled workers, manage applications, and build your team with confidence.
              </CardContent>
            </Card>

            {/* Feature 3 */}
            <Card className="border-slate-700 bg-slate-800/50 backdrop-blur hover:border-orange-500/50 transition-all">
              <CardHeader>
                <MapPin className="h-12 w-12 text-orange-400 mb-4" />
                <CardTitle className="text-white text-2xl">Land Acquisition</CardTitle>
                <CardDescription className="text-slate-400">
                  Find and secure the perfect location
                </CardDescription>
              </CardHeader>
              <CardContent className="text-slate-300">
                Browse available land parcels, compare locations, and streamline your acquisition process.
              </CardContent>
            </Card>

            {/* Feature 4 - Crypto Payments with Image */}
            <Card className="border-slate-700 bg-slate-800/50 backdrop-blur hover:border-orange-500/50 transition-all overflow-hidden">
              <div className="h-32 overflow-hidden">
                <img 
                  src="https://mgx-backend-cdn.metadl.com/generate/images/158492/2026-02-07/05c375e6-6a0a-4edf-a55d-fa7c18953cdb.png"
                  alt="Cryptocurrency payment"
                  className="w-full h-full object-cover opacity-60"
                />
              </div>
              <CardHeader>
                <Shield className="h-12 w-12 text-orange-400 mb-4" />
                <CardTitle className="text-white text-2xl">Crypto Payments</CardTitle>
                <CardDescription className="text-slate-400">
                  Private and secure transactions with Monero
                </CardDescription>
              </CardHeader>
              <CardContent className="text-slate-300">
                Pay for subscriptions and verification with cryptocurrency for enhanced privacy and security.
              </CardContent>
            </Card>

            {/* Feature 5 - Verification with Badge Image */}
            <Card className="border-slate-700 bg-slate-800/50 backdrop-blur hover:border-orange-500/50 transition-all">
              <CardHeader>
                <div className="flex items-center gap-3 mb-4">
                  <Zap className="h-12 w-12 text-orange-400" />
                  <img 
                    src="https://mgx-backend-cdn.metadl.com/generate/images/158492/2026-02-07/9630d66a-d783-4cbd-880a-e3f9beb225b1.png"
                    alt="Verification badge"
                    className="h-12 w-12"
                  />
                </div>
                <CardTitle className="text-white text-2xl">Verified Badges</CardTitle>
                <CardDescription className="text-slate-400">
                  Build trust with verification
                </CardDescription>
              </CardHeader>
              <CardContent className="text-slate-300">
                Get verified as a worker or agent to gain credibility and access premium opportunities.
              </CardContent>
            </Card>

            {/* Feature 6 */}
            <Card className="border-slate-700 bg-slate-800/50 backdrop-blur hover:border-orange-500/50 transition-all">
              <CardHeader>
                <TrendingUp className="h-12 w-12 text-orange-400 mb-4" />
                <CardTitle className="text-white text-2xl">Flexible Plans</CardTitle>
                <CardDescription className="text-slate-400">
                  Scale as you grow
                </CardDescription>
              </CardHeader>
              <CardContent className="text-slate-300">
                From free to enterprise, choose a plan that fits your needs with transparent pricing.
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Land Acquisition Showcase */}
      <section className="py-20 px-4 bg-slate-900/50">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="text-4xl font-bold text-white mb-4">
                Prime Land Opportunities
              </h2>
              <p className="text-xl text-slate-300 mb-6">
                Discover and acquire the perfect location for your next construction project with our comprehensive land marketplace.
              </p>
              <Button
                size="lg"
                className="bg-orange-500 hover:bg-orange-600"
                onClick={() => navigate("/land-acquisition")}
              >
                Explore Land Parcels
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
            <div className="rounded-lg overflow-hidden shadow-2xl">
              <img 
                src="https://mgx-backend-cdn.metadl.com/generate/images/158492/2026-02-07/f970baaf-7b00-4deb-a8fc-8335b16977ed.png"
                alt="Aerial view of land parcels"
                className="w-full h-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <Card className="border-orange-500/30 bg-gradient-to-r from-orange-500/10 to-orange-600/10 backdrop-blur">
            <CardContent className="p-12 text-center">
              <h2 className="text-4xl font-bold text-white mb-4">
                Ready to Transform Your Construction Business?
              </h2>
              <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
                Join thousands of AI agents and workers already using our platform
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  size="lg"
                  className="bg-orange-500 hover:bg-orange-600 text-white text-lg px-8"
                  onClick={() => navigate("/register")}
                >
                  Start Free Trial
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-orange-500 text-orange-400 hover:bg-orange-500/10 text-lg px-8"
                  onClick={() => navigate("/pricing")}
                >
                  Compare Plans
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8 px-4">
        <div className="container mx-auto text-center text-slate-400">
          <p>&copy; 2026 AI Construction Platform. All rights reserved.</p>
          <p className="mt-2 text-sm">Powered by AI, secured by blockchain</p>
        </div>
      </footer>
    </div>
  );
}