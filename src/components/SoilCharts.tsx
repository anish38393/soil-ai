import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import type { SoilAnalysisResult } from "@/lib/soil-analysis";

export default function SoilCharts({ result }: { result: SoilAnalysisResult }) {
  const radarData = [
    { param: "pH", score: result.details.ph.score },
    { param: "Moisture", score: result.details.moisture.score },
    { param: "Nitrogen", score: result.details.nitrogen.score },
    { param: "Phosphorus", score: result.details.phosphorus.score },
    { param: "Potassium", score: result.details.potassium.score },
  ];

  const barData = [
    { name: "N", value: result.details.nitrogen.value, fill: "hsl(210, 60%, 50%)" },
    { name: "P", value: result.details.phosphorus.value, fill: "hsl(280, 50%, 55%)" },
    { name: "K", value: result.details.potassium.value, fill: "hsl(36, 70%, 50%)" },
    { name: "pH", value: result.details.ph.value * 7, fill: "hsl(142, 45%, 40%)" },
    { name: "H₂O", value: result.details.moisture.value, fill: "hsl(200, 70%, 55%)" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in" style={{ animationDelay: "0.15s" }}>
      <Card className="border-2 border-primary/10 shadow-lg">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">📊 Nutrient Balance</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="hsl(40, 20%, 88%)" />
              <PolarAngleAxis dataKey="param" tick={{ fill: "hsl(150, 10%, 45%)", fontSize: 12 }} />
              <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
              <Radar dataKey="score" stroke="hsl(142, 45%, 32%)" fill="hsl(142, 45%, 32%)" fillOpacity={0.3} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="border-2 border-primary/10 shadow-lg">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">📈 Parameter Levels</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(40, 20%, 88%)" />
              <XAxis dataKey="name" tick={{ fill: "hsl(150, 10%, 45%)", fontSize: 12 }} />
              <YAxis tick={{ fill: "hsl(150, 10%, 45%)", fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(40, 25%, 99%)",
                  border: "1px solid hsl(40, 20%, 88%)",
                  borderRadius: "8px",
                }}
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
