import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, DollarSign, MapPin, Users } from "lucide-react";

interface ProjectCardProps {
  title: string;
  description: string;
  location: string;
  budget: string;
  deadline: string;
  workersNeeded: number;
  status: "open" | "in-progress" | "completed";
}

export default function ProjectCard({
  title,
  description,
  location,
  budget,
  deadline,
  workersNeeded,
  status,
}: ProjectCardProps) {
  const statusColors = {
    open: "bg-emerald-500",
    "in-progress": "bg-amber-500",
    completed: "bg-slate-500",
  };

  return (
    <Card className="bg-slate-800 border-slate-700 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle className="text-white text-xl">{title}</CardTitle>
          <Badge className={`${statusColors[status]} text-white`}>
            {status.replace("-", " ")}
          </Badge>
        </div>
        <CardDescription className="text-slate-400">{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center space-x-2 text-slate-300">
            <MapPin className="h-4 w-4 text-blue-500" />
            <span>{location}</span>
          </div>
          <div className="flex items-center space-x-2 text-slate-300">
            <DollarSign className="h-4 w-4 text-emerald-500" />
            <span>{budget}</span>
          </div>
          <div className="flex items-center space-x-2 text-slate-300">
            <Calendar className="h-4 w-4 text-amber-500" />
            <span>{deadline}</span>
          </div>
          <div className="flex items-center space-x-2 text-slate-300">
            <Users className="h-4 w-4 text-purple-500" />
            <span>{workersNeeded} workers</span>
          </div>
        </div>
        <Button className="w-full bg-blue-500 hover:bg-blue-600">View Details</Button>
      </CardContent>
    </Card>
  );
}