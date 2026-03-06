import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { SoilAnalysisResult } from "@/lib/soil-analysis";

export default function FertilizerRecommendations({ fertilizers }: { fertilizers: SoilAnalysisResult["fertilizers"] }) {
  return (
    <Card className="border-2 border-primary/10 shadow-lg animate-fade-in" style={{ animationDelay: "0.2s" }}>
      <CardHeader className="pb-3">
        <CardTitle className="text-xl">🧪 Fertilizer Recommendations</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {fertilizers.map((f, i) => (
            <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
              <Badge
                variant={f.type?.toLowerCase() === "organic" ? "default" : "outline"}
                className="mt-0.5 shrink-0 text-xs"
              >
                {f.type?.toLowerCase() === "organic" ? "🌿 Organic" : "⚗️ Chemical"}
              </Badge>
              <div>
                <p className="font-medium text-sm">{f.name}</p>
                <p className="text-xs text-muted-foreground">{f.reason}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
