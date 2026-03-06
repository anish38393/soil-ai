import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { SoilAnalysisResult } from "@/lib/soil-analysis";

export default function CropRecommendations({ crops, climateNote }: { crops: SoilAnalysisResult["crops"]; climateNote?: string }) {
  return (
    <Card className="border-2 border-primary/10 shadow-lg animate-fade-in" style={{ animationDelay: "0.1s" }}>
      <CardHeader className="pb-3">
        <CardTitle className="text-xl">🌾 Recommended Crops</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4">
          Based on your soil nutrients{climateNote ? " and climate conditions" : ""}, these crops will thrive:
        </p>
        {climateNote && (
          <p className="text-xs text-accent-foreground bg-secondary/50 rounded-lg px-3 py-2 mb-4">
            🌍 {climateNote}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {crops.map((crop) => (
            <Badge
              key={crop}
              variant="secondary"
              className="text-sm px-4 py-2 rounded-full"
            >
              {crop}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
