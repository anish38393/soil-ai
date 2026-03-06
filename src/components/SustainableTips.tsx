import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SustainableTips({ tips }: { tips: string[] }) {
  return (
    <Card className="border-2 border-primary/10 shadow-lg animate-fade-in" style={{ animationDelay: "0.3s" }}>
      <CardHeader className="pb-3">
        <CardTitle className="text-xl">♻️ Sustainable Farming Tips</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {tips.map((tip, i) => (
            <li key={i} className="text-sm p-3 rounded-lg bg-muted/50 leading-relaxed">
              {tip}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
