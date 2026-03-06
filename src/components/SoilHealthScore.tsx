import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { SoilAnalysisResult } from "@/lib/soil-analysis";

const statusConfig = {
  good: { label: "Good", className: "bg-soil-good text-primary-foreground" },
  moderate: { label: "Moderate", className: "bg-soil-moderate text-primary-foreground" },
  poor: { label: "Poor", className: "bg-soil-poor text-primary-foreground" },
};

export default function SoilHealthScore({ result }: { result: SoilAnalysisResult }) {
  const config = statusConfig[result.status];

  return (
    <Card className="border-2 border-primary/10 shadow-lg animate-fade-in">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl">🌍 Soil Health Score</CardTitle>
          <Badge className={config.className + " text-sm px-3 py-1"}>
            {config.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="text-center">
          <div className="text-6xl font-serif font-bold text-foreground">{result.score}</div>
          <p className="text-muted-foreground text-sm mt-1">out of 100</p>
        </div>

        <div className="space-y-3">
          {Object.entries(result.details).map(([key, detail]) => (
            <div key={key} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="capitalize font-medium">{key}</span>
                <Badge variant="outline" className="text-xs">
                  {detail.value} {key === "ph" ? "" : key === "moisture" ? "%" : "kg/ha"}
                </Badge>
              </div>
              <Progress value={detail.score} className="h-2" />
              <p className="text-xs text-muted-foreground">{detail.message}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
