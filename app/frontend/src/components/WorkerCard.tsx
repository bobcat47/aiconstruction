import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MapPin, Star, Briefcase } from "lucide-react";

interface WorkerCardProps {
  name: string;
  specialty: string;
  location: string;
  rating: number;
  experience: string;
  hourlyRate: string;
  availability: "available" | "busy";
}

export default function WorkerCard({
  name,
  specialty,
  location,
  rating,
  experience,
  hourlyRate,
  availability,
}: WorkerCardProps) {
  return (
    <Card className="bg-slate-800 border-slate-700 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
      <CardHeader>
        <div className="flex items-start space-x-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src="https://mgx-backend-cdn.metadl.com/generate/images/158492/2026-02-06/775ba680-0bf1-494f-afd9-f88a7ed9c485.png" />
            <AvatarFallback>{name.split(" ").map(n => n[0]).join("")}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <CardTitle className="text-white text-lg">{name}</CardTitle>
            <CardDescription className="text-slate-400">{specialty}</CardDescription>
            <div className="flex items-center space-x-1 mt-1">
              <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
              <span className="text-sm text-slate-300">{rating.toFixed(1)}</span>
            </div>
          </div>
          <Badge className={availability === "available" ? "bg-emerald-500" : "bg-slate-500"}>
            {availability}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2 text-sm">
          <div className="flex items-center space-x-2 text-slate-300">
            <MapPin className="h-4 w-4 text-blue-500" />
            <span>{location}</span>
          </div>
          <div className="flex items-center space-x-2 text-slate-300">
            <Briefcase className="h-4 w-4 text-purple-500" />
            <span>{experience} experience</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Hourly Rate:</span>
            <span className="text-emerald-500 font-semibold">{hourlyRate}</span>
          </div>
        </div>
        <Button className="w-full bg-blue-500 hover:bg-blue-600">Contact Worker</Button>
      </CardContent>
    </Card>
  );
}