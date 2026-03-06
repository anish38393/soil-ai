import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Clock, Leaf, CloudRain, ThermometerSun, Wind, Brain } from "lucide-react";
import type { SoilAnalysisResult } from "@/lib/soil-analysis";

export default function CropSustainability({ sustainability }: { sustainability?: SoilAnalysisResult["sustainability"] }) {
    if (!sustainability) return null;

    const {
        recommended_crop,
        sustainability_level,
        confidence,
        estimated_growth_duration_days,
        weather_risk,
        weather_data,
        ai_explanation
    } = sustainability;

    let riskColor = "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
    if (weather_risk.toLowerCase() === "moderate") riskColor = "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400";
    if (weather_risk.toLowerCase() === "high") riskColor = "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";

    let susColor = "text-green-600 dark:text-green-400";
    if (sustainability_level.toLowerCase() === "moderate") susColor = "text-yellow-600 dark:text-yellow-400";
    if (sustainability_level.toLowerCase() === "poor" || sustainability_level.toLowerCase() === "low") susColor = "text-red-600 dark:text-red-400";

    return (
        <Card className="border-2 border-primary/20 shadow-xl bg-gradient-to-br from-card to-secondary/20 overflow-hidden animate-fade-in">
            <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
            <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                    <CardTitle className="text-xl flex items-center gap-2">
                        <Brain className="h-5 w-5 text-primary" />
                        AI Crop Sustainability Prediction
                    </CardTitle>
                    <Badge variant="outline" className="font-mono bg-background">
                        {confidence}% Match
                    </Badge>
                </div>
                <CardDescription>
                    Data-fused recommendation using 7-day weather forecast, soil fertility, and ML analysis.
                </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
                {/* Core Prediction Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="p-3 bg-background rounded-lg border border-border/50 text-center">
                        <Leaf className="h-5 w-5 mx-auto mb-1 text-primary" />
                        <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Recommended Crop</div>
                        <div className="text-lg font-bold">{recommended_crop}</div>
                    </div>
                    <div className="p-3 bg-background rounded-lg border border-border/50 text-center">
                        <div className="h-5 w-5 mx-auto mb-1 flex items-center justify-center text-xl">🎯</div>
                        <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Sustainability</div>
                        <div className={`text-lg font-bold ${susColor}`}>{sustainability_level}</div>
                    </div>
                    <div className="p-3 bg-background rounded-lg border border-border/50 text-center">
                        <Clock className="h-5 w-5 mx-auto mb-1 text-blue-500" />
                        <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Est. Duration</div>
                        <div className="text-lg font-bold">{estimated_growth_duration_days} Days</div>
                    </div>
                    <div className={`p-3 rounded-lg border border-border/50 text-center ${riskColor}`}>
                        <AlertTriangle className="h-5 w-5 mx-auto mb-1" />
                        <div className="text-xs uppercase tracking-wider font-semibold opacity-80">Weather Risk</div>
                        <div className="text-lg font-bold">{weather_risk}</div>
                    </div>
                </div>

                {/* Fused Weather Forecast */}
                <div className="p-4 rounded-lg bg-secondary/30 border border-secondary">
                    <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                        🌤️ Fused Weather Forecast (Next 7-10 Days)
                    </h4>
                    <div className="flex flex-wrap gap-4 text-sm">
                        <div className="flex items-center gap-1.5"><ThermometerSun className="h-4 w-4 text-orange-500" /> {weather_data.temperature_avg}°C Avg</div>
                        <div className="flex items-center gap-1.5"><CloudRain className="h-4 w-4 text-blue-500" /> {weather_data.rainfall_forecast}mm Projected</div>
                        <div className="flex items-center gap-1.5"><Wind className="h-4 w-4 text-teal-500" /> {weather_data.humidity_avg}% Humidity</div>
                        <Badge variant="secondary" className="ml-auto">{weather_data.condition}</Badge>
                    </div>
                </div>

                {/* LLM Reasoning */}
                <div className="relative p-4 rounded-lg bg-primary/5 border-l-4 border-l-primary/50">
                    <h4 className="text-xs font-semibold uppercase text-primary/80 tracking-wider mb-2">AI Reasoning Explanation</h4>
                    <p className="text-sm leading-relaxed text-foreground/90">
                        {ai_explanation}
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}
