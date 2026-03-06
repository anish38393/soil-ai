import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Leaf, CloudSun, ChevronDown, ChevronUp, MapPin, Database } from "lucide-react";
import { useEffect } from "react";
import type { SoilData, ClimateData } from "@/lib/soil-analysis";

interface SoilInputFormProps {
  onAnalyze: (data: SoilData) => void;
}

const soilFields = [
  { key: "ph", label: "pH Level", min: 0, max: 14, step: 0.1, unit: "", placeholder: "6.5", icon: "🧪" },
  { key: "moisture", label: "Moisture", min: 0, max: 100, step: 1, unit: "%", placeholder: "35", icon: "💧" },
  { key: "nitrogen", label: "Nitrogen (N)", min: 0, max: 100, step: 1, unit: "kg/ha", placeholder: "30", icon: "🟢" },
  { key: "phosphorus", label: "Phosphorus (P)", min: 0, max: 100, step: 1, unit: "kg/ha", placeholder: "25", icon: "🟣" },
  { key: "potassium", label: "Potassium (K)", min: 0, max: 100, step: 1, unit: "kg/ha", placeholder: "20", icon: "🟡" },
] as const;

const climateFields = [
  { key: "temperature", label: "Avg Temperature", min: -10, max: 55, step: 1, unit: "°C", placeholder: "28", icon: "🌡️" },
  { key: "rainfall", label: "Annual Rainfall", min: 0, max: 5000, step: 10, unit: "mm", placeholder: "800", icon: "🌧️" },
  { key: "humidity", label: "Humidity", min: 0, max: 100, step: 1, unit: "%", placeholder: "60", icon: "💨" },
] as const;

const seasons = [
  { value: "kharif", label: "🌧️ Kharif (Monsoon)", desc: "Jun–Oct" },
  { value: "rabi", label: "❄️ Rabi (Winter)", desc: "Oct–Mar" },
  { value: "zaid", label: "☀️ Zaid (Summer)", desc: "Mar–Jun" },
] as const;

const soilTypes = [
  "Alluvial",
  "Black",
  "Red",
  "Laterite",
  "Arid",
  "Loamy",
  "Sandy",
  "Clayey"
];

export default function SoilInputForm({ onAnalyze }: SoilInputFormProps) {
  const [values, setValues] = useState<Record<string, string>>({
    ph: "", moisture: "", nitrogen: "", phosphorus: "", potassium: "",
  });
  const [climateValues, setClimateValues] = useState<Record<string, string>>({
    temperature: "", rainfall: "", humidity: "",
  });
  const [season, setSeason] = useState<ClimateData["season"]>("kharif");
  const [soilType, setSoilType] = useState<string>("Loamy");
  const [location, setLocation] = useState<{ lat: string, lng: string }>({ lat: "", lng: "" });
  const [showClimate, setShowClimate] = useState(false);

  const hasClimateData = climateValues.temperature || climateValues.rainfall || climateValues.humidity || (location.lat && location.lng);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const soilData: SoilData = {
      ph: parseFloat(values.ph) || 0,
      moisture: parseFloat(values.moisture) || 0,
      nitrogen: parseFloat(values.nitrogen) || 0,
      phosphorus: parseFloat(values.phosphorus) || 0,
      potassium: parseFloat(values.potassium) || 0,
      soil_type: soilType,
    };

    if (showClimate && hasClimateData) {
      soilData.climate = {
        temperature: parseFloat(climateValues.temperature) || 25,
        rainfall: parseFloat(climateValues.rainfall) || 800,
        humidity: parseFloat(climateValues.humidity) || 60,
        season,
      };
      if (location.lat && location.lng) {
        soilData.location = { lat: parseFloat(location.lat), lng: parseFloat(location.lng) };
      }
    }

    onAnalyze(soilData);
  };

  const loadSample = () => {
    setValues({ ph: "6.5", moisture: "35", nitrogen: "30", phosphorus: "25", potassium: "20" });
    setClimateValues({ temperature: "28", rainfall: "900", humidity: "65" });
    setSoilType("Alluvial");
    setLocation({ lat: "28.6139", lng: "77.2090" }); // Default to New Delhi coordinates
    setSeason("kharif");
    setShowClimate(true);
  };

  const handleVoiceData = (data: Partial<{ ph: number; moisture: number; nitrogen: number; phosphorus: number; potassium: number; }>) => {
    setValues(prev => ({
      ...prev,
      ...(data.ph !== undefined && data.ph > 0 ? { ph: data.ph.toString() } : {}),
      ...(data.moisture !== undefined && data.moisture > 0 ? { moisture: data.moisture.toString() } : {}),
      ...(data.nitrogen !== undefined && data.nitrogen > 0 ? { nitrogen: data.nitrogen.toString() } : {}),
      ...(data.phosphorus !== undefined && data.phosphorus > 0 ? { phosphorus: data.phosphorus.toString() } : {}),
      ...(data.potassium !== undefined && data.potassium > 0 ? { potassium: data.potassium.toString() } : {}),
    }));
  };

  useEffect(() => {
    const handleUpdateSoil = (e: CustomEvent) => {
      handleVoiceData(e.detail);
    };
    window.addEventListener('update-soil', handleUpdateSoil as EventListener);
    return () => window.removeEventListener('update-soil', handleUpdateSoil as EventListener);
  }, []);

  const getLocationFromBrowser = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude.toFixed(4),
            lng: position.coords.longitude.toFixed(4)
          });
          setShowClimate(true); // Open the section to show it worked
        },
        (error) => {
          console.error("Error getting location:", error);
          alert("Unable to retrieve your location. Please enter manually.");
        }
      );
    } else {
      alert("Geolocation is not supported by this browser.");
    }
  };

  return (
    <Card className="border-2 border-primary/10 shadow-lg">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-2xl">
          <Leaf className="h-6 w-6 text-primary" />
          Soil Parameters
        </CardTitle>
        <CardDescription>
          Enter your soil test results to get AI-powered recommendations
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {soilFields.map((f) => (
            <div key={f.key} className="space-y-1.5">
              <Label htmlFor={f.key} className="flex items-center gap-2 text-sm font-medium">
                <span>{f.icon}</span> {f.label} {f.unit && <span className="text-muted-foreground text-xs">({f.unit})</span>}
              </Label>
              <Input
                id={f.key}
                type="number"
                min={f.min}
                max={f.max}
                step={f.step}
                placeholder={f.placeholder}
                value={values[f.key]}
                onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                required
                className="bg-background"
              />
            </div>
          ))}

          <div className="space-y-1.5">
            <Label htmlFor="soil_type" className="flex items-center gap-2 text-sm font-medium">
              <span><Database className="h-4 w-4" /></span> Soil Type
            </Label>
            <select
              id="soil_type"
              value={soilType}
              onChange={(e) => setSoilType(e.target.value)}
              className="w-full flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="" disabled>Select dominant soil type</option>
              {soilTypes.map(st => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>

          {/* Climate toggle */}
          <button
            type="button"
            onClick={() => setShowClimate(!showClimate)}
            className="w-full flex items-center justify-between p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors text-sm font-medium"
          >
            <span className="flex items-center gap-2">
              <CloudSun className="h-4 w-4 text-accent-foreground" />
              Climate & Season Data
              {hasClimateData && showClimate && (
                <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">Active</span>
              )}
            </span>
            {showClimate ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          {showClimate && (
            <div className="space-y-4 p-4 rounded-lg border border-accent/30 bg-secondary/20 animate-fade-in">
              <p className="text-xs text-muted-foreground">
                Adding climate data improves crop recommendations for your region.
              </p>

              {climateFields.map((f) => (
                <div key={f.key} className="space-y-1.5">
                  <Label htmlFor={f.key} className="flex items-center gap-2 text-sm font-medium">
                    <span>{f.icon}</span> {f.label} <span className="text-muted-foreground text-xs">({f.unit})</span>
                  </Label>
                  <Input
                    id={f.key}
                    type="number"
                    min={f.min}
                    max={f.max}
                    step={f.step}
                    placeholder={f.placeholder}
                    value={climateValues[f.key]}
                    onChange={(e) => setClimateValues((v) => ({ ...v, [f.key]: e.target.value }))}
                    className="bg-background"
                  />
                </div>
              ))}

              <div className="space-y-1.5 pt-2 border-t border-accent/30 mt-4">
                <Label className="flex items-center justify-between text-sm font-medium">
                  <span className="flex items-center gap-2"><MapPin className="h-4 w-4" /> Farm Location (For Weather Forecast)</span>
                  <Button type="button" variant="outline" size="sm" onClick={getLocationFromBrowser} className="h-7 text-xs px-2">
                    Auto-Detect
                  </Button>
                </Label>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  <div className="space-y-1">
                    <Label htmlFor="lat" className="text-xs text-muted-foreground">Latitude</Label>
                    <Input
                      id="lat"
                      type="number"
                      step="0.0001"
                      placeholder="28.6139"
                      value={location.lat}
                      onChange={(e) => setLocation(prev => ({ ...prev, lat: e.target.value }))}
                      className="bg-background h-8 text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="lng" className="text-xs text-muted-foreground">Longitude</Label>
                    <Input
                      id="lng"
                      type="number"
                      step="0.0001"
                      placeholder="77.2090"
                      value={location.lng}
                      onChange={(e) => setLocation(prev => ({ ...prev, lng: e.target.value }))}
                      className="bg-background h-8 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 mt-4">
                <Label className="flex items-center gap-2 text-sm font-medium">
                  <span>📅</span> Growing Season
                </Label>
                <div className="grid grid-cols-3 gap-2">
                  {seasons.map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => setSeason(s.value)}
                      className={`p-2 rounded-lg text-xs text-center border transition-all ${season === s.value
                        ? "border-primary bg-primary/10 font-semibold"
                        : "border-border bg-background hover:border-primary/40"
                        }`}
                    >
                      <div>{s.label}</div>
                      <div className="text-muted-foreground mt-0.5">{s.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button type="submit" className="flex-1" size="lg">
              🔬 Analyze Soil
            </Button>
            <Button type="button" variant="outline" onClick={loadSample} size="lg">
              Sample
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
