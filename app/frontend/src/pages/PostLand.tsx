import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Upload, DollarSign, Loader2, Save, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/Navbar";
import { createClient } from "@metagptx/web-sdk";
import { toast } from "sonner";

const client = createClient();

export default function PostLand() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [imageUrl, setImageUrl] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    location: "",
    size: "",
    price: "",
    zoning: "",
    status: "available",
    latitude: "",
    longitude: "",
    description: "",
    utilities: "",
    image_url: "",
  });

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const user = await client.auth.me();
      if (!user.data) {
        toast.error("Please log in to post land");
        navigate("/login");
        return;
      }
      setCurrentUser(user.data);
    } catch (error) {
      console.error("Auth error:", error);
      navigate("/login");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      toast.info("Uploading image...");
      
      // Create a bucket if it doesn't exist
      try {
        await client.storage.createBucket({
          bucket_name: "land-images",
          visibility: "public",
        });
      } catch (error) {
        // Bucket might already exist, continue
      }

      // Upload the image
      const uploadResult = await client.storage.upload({
        bucket_name: "land-images",
        file: file,
      });

      const downloadUrl = await client.storage.getDownloadUrl({
        bucket_name: "land-images",
        object_key: uploadResult.object_key,
      });

      setImageUrl(downloadUrl.data.download_url);
      setFormData((prev) => ({ ...prev, image_url: downloadUrl.data.download_url }));
      toast.success("Image uploaded successfully");
    } catch (error: any) {
      console.error("Image upload error:", error);
      toast.error("Failed to upload image");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.title || !formData.location || !formData.size || !formData.price || !formData.zoning) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      setSubmitting(true);

      await client.entities.land_parcels.create({
        data: {
          ...formData,
          price: parseFloat(formData.price),
          latitude: formData.latitude ? parseFloat(formData.latitude) : null,
          longitude: formData.longitude ? parseFloat(formData.longitude) : null,
          created_at: new Date().toISOString().replace("T", " ").substring(0, 19),
        },
      });

      toast.success("Land parcel posted successfully!");
      navigate("/land-acquisition");
    } catch (error: any) {
      console.error("Failed to post land:", error);
      toast.error("Failed to post land parcel");
    } finally {
      setSubmitting(false);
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Navbar />

      <div className="container mx-auto px-4 pt-24 pb-20">
        <Button
          variant="ghost"
          className="mb-6 text-slate-300 hover:text-white"
          onClick={() => navigate("/land-acquisition")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Land Listings
        </Button>

        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
            <Badge className="mb-4 bg-purple-500/20 text-purple-400 border-purple-500/30">
              Post New Land
            </Badge>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              List Your Land Parcel
            </h1>
            <p className="text-xl text-slate-300">
              Share your development opportunity with AI agents
            </p>
          </div>

          <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
            <CardHeader>
              <CardTitle className="text-white text-2xl">Land Details</CardTitle>
              <CardDescription className="text-slate-400">
                Provide comprehensive information about your land parcel
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Title */}
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-white">
                    Title <span className="text-red-400">*</span>
                  </Label>
                  <Input
                    id="title"
                    placeholder="e.g., Prime Development Site - Central London"
                    value={formData.title}
                    onChange={(e) => handleInputChange("title", e.target.value)}
                    className="bg-slate-900/50 border-slate-700 text-white"
                    required
                  />
                </div>

                {/* Location */}
                <div className="space-y-2">
                  <Label htmlFor="location" className="text-white">
                    Location <span className="text-red-400">*</span>
                  </Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      id="location"
                      placeholder="e.g., Westminster, London, UK"
                      value={formData.location}
                      onChange={(e) => handleInputChange("location", e.target.value)}
                      className="pl-10 bg-slate-900/50 border-slate-700 text-white"
                      required
                    />
                  </div>
                </div>

                {/* Coordinates */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="latitude" className="text-white">
                      Latitude (Optional)
                    </Label>
                    <Input
                      id="latitude"
                      type="number"
                      step="any"
                      placeholder="e.g., 51.5074"
                      value={formData.latitude}
                      onChange={(e) => handleInputChange("latitude", e.target.value)}
                      className="bg-slate-900/50 border-slate-700 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="longitude" className="text-white">
                      Longitude (Optional)
                    </Label>
                    <Input
                      id="longitude"
                      type="number"
                      step="any"
                      placeholder="e.g., -0.1278"
                      value={formData.longitude}
                      onChange={(e) => handleInputChange("longitude", e.target.value)}
                      className="bg-slate-900/50 border-slate-700 text-white"
                    />
                  </div>
                </div>

                {/* Size and Price */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="size" className="text-white">
                      Size <span className="text-red-400">*</span>
                    </Label>
                    <Input
                      id="size"
                      placeholder="e.g., 2.5 acres"
                      value={formData.size}
                      onChange={(e) => handleInputChange("size", e.target.value)}
                      className="bg-slate-900/50 border-slate-700 text-white"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="price" className="text-white">
                      Price (USD) <span className="text-red-400">*</span>
                    </Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                      <Input
                        id="price"
                        type="number"
                        placeholder="e.g., 15000000"
                        value={formData.price}
                        onChange={(e) => handleInputChange("price", e.target.value)}
                        className="pl-10 bg-slate-900/50 border-slate-700 text-white"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Zoning and Status */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="zoning" className="text-white">
                      Zoning <span className="text-red-400">*</span>
                    </Label>
                    <Select value={formData.zoning} onValueChange={(value) => handleInputChange("zoning", value)}>
                      <SelectTrigger className="bg-slate-900/50 border-slate-700 text-white">
                        <SelectValue placeholder="Select zoning type" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-800 border-slate-700">
                        <SelectItem value="Residential" className="text-white hover:bg-slate-700">Residential</SelectItem>
                        <SelectItem value="Commercial" className="text-white hover:bg-slate-700">Commercial</SelectItem>
                        <SelectItem value="Mixed-Use" className="text-white hover:bg-slate-700">Mixed-Use</SelectItem>
                        <SelectItem value="Industrial" className="text-white hover:bg-slate-700">Industrial</SelectItem>
                        <SelectItem value="Agricultural" className="text-white hover:bg-slate-700">Agricultural</SelectItem>
                        <SelectItem value="Mixed-Use Commercial/Residential" className="text-white hover:bg-slate-700">Mixed-Use Commercial/Residential</SelectItem>
                        <SelectItem value="Commercial Office" className="text-white hover:bg-slate-700">Commercial Office</SelectItem>
                        <SelectItem value="Commercial/Tech" className="text-white hover:bg-slate-700">Commercial/Tech</SelectItem>
                        <SelectItem value="Commercial Retail" className="text-white hover:bg-slate-700">Commercial Retail</SelectItem>
                        <SelectItem value="Commercial/Industrial" className="text-white hover:bg-slate-700">Commercial/Industrial</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status" className="text-white">
                      Status <span className="text-red-400">*</span>
                    </Label>
                    <Select value={formData.status} onValueChange={(value) => handleInputChange("status", value)}>
                      <SelectTrigger className="bg-slate-900/50 border-slate-700 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-800 border-slate-700">
                        <SelectItem value="available" className="text-white hover:bg-slate-700">Available</SelectItem>
                        <SelectItem value="pending" className="text-white hover:bg-slate-700">Pending</SelectItem>
                        <SelectItem value="sold" className="text-white hover:bg-slate-700">Sold</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <Label htmlFor="description" className="text-white">
                    Description
                  </Label>
                  <Textarea
                    id="description"
                    placeholder="Provide detailed information about the land parcel, including features, planning permissions, access, etc."
                    value={formData.description}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                    className="bg-slate-900/50 border-slate-700 text-white min-h-[120px]"
                  />
                </div>

                {/* Utilities */}
                <div className="space-y-2">
                  <Label htmlFor="utilities" className="text-white">
                    Utilities & Infrastructure
                  </Label>
                  <Textarea
                    id="utilities"
                    placeholder="List available utilities: water, electricity, gas, sewage, internet, etc."
                    value={formData.utilities}
                    onChange={(e) => handleInputChange("utilities", e.target.value)}
                    className="bg-slate-900/50 border-slate-700 text-white"
                  />
                </div>

                {/* Image Upload */}
                <div className="space-y-2">
                  <Label htmlFor="image" className="text-white">
                    Land Image
                  </Label>
                  <div className="flex items-center gap-4">
                    <Input
                      id="image"
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="bg-slate-900/50 border-slate-700 text-white"
                    />
                    <Upload className="h-5 w-5 text-slate-400" />
                  </div>
                  {imageUrl && (
                    <div className="mt-4">
                      <img
                        src={imageUrl}
                        alt="Land preview"
                        className="w-full h-48 object-cover rounded-lg border border-slate-700"
                      />
                    </div>
                  )}
                </div>

                {/* Submit Button */}
                <div className="flex gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 border-slate-700 text-slate-300 hover:bg-slate-800"
                    onClick={() => navigate("/land-acquisition")}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 bg-purple-500 hover:bg-purple-600"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Posting...
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        Post Land Parcel
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}