import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, Sprout, Droplets, Wheat, Leaf } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

interface CalendarWeek {
    week: number;
    phase: string;
    action: string;
    water_need: string;
}

interface SmartCalendarProps {
    crop: string;
    location: { lat: number; lng: number } | null;
}

export const SmartCalendar = ({ crop, location }: SmartCalendarProps) => {
    const [weeks, setWeeks] = useState<CalendarWeek[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCalendar = async () => {
            if (!crop) return;

            setLoading(true);
            try {
                const res = await fetch("http://localhost:5000/api/calendar", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ crop, location })
                });

                if (!res.ok) throw new Error("Failed to fetch calendar data");

                const data = await res.json();
                if (data && data.weeks) {
                    setWeeks(data.weeks);
                } else {
                    toast.error("Invalid calendar format received from the AI.");
                }
            } catch (err) {
                console.error("Calendar Error:", err);
                toast.error("Failed to generate the Smart Sowing Calendar.");
            } finally {
                setLoading(false);
            }
        };

        fetchCalendar();
    }, [crop, location]);

    const getPhaseIcon = (phase: string) => {
        const p = phase.toLowerCase();
        if (p.includes('sow') || p.includes('plant') || p.includes('prep')) return <Sprout className="w-5 h-5 text-amber-600" />;
        if (p.includes('grow') || p.includes('veg') || p.includes('leaf')) return <Leaf className="w-5 h-5 text-emerald-600" />;
        if (p.includes('harvest') || p.includes('yield') || p.includes('matur')) return <Wheat className="w-5 h-5 text-yellow-600" />;
        return <Sprout className="w-5 h-5 text-primary" />;
    };

    const getWaterBadgeColor = (need: string) => {
        const n = need.toLowerCase();
        if (n.includes('high') || n.includes('crit')) return 'bg-blue-500 hover:bg-blue-600';
        if (n.includes('med')) return 'bg-blue-400 hover:bg-blue-500';
        if (n.includes('low')) return 'bg-blue-300 hover:bg-blue-400';
        return 'bg-secondary text-secondary-foreground';
    };

    if (loading) {
        return (
            <Card className="shadow-lg border-primary/20 bg-card">
                <CardHeader className="bg-primary/5 pb-4 border-b border-border/50">
                    <CardTitle className="flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-primary" />
                        Generating Smart Calendar for {crop}...
                    </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[...Array(6)].map((_, i) => (
                            <Skeleton key={i} className="h-28 w-full rounded-xl" />
                        ))}
                    </div>
                </CardContent>
            </Card>
        );
    }

    if (!weeks.length) return null;

    return (
        <Card className="shadow-lg border-primary/20 bg-card overflow-hidden">
            <CardHeader className="bg-primary/5 pb-4 border-b border-border/50">
                <CardTitle className="flex items-center gap-2 text-xl font-serif">
                    <Calendar className="w-6 h-6 text-primary" />
                    12-Week Smart Farming Calendar for {crop}
                </CardTitle>
                <CardDescription>
                    AI-powered week-by-week guide tailored to your location's climate.
                </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {weeks.map((weekData) => (
                        <div
                            key={weekData.week}
                            className="flex flex-col p-4 rounded-xl border bg-card/50 hover:bg-accent/10 hover:border-primary/40 transition-all group"
                        >
                            <div className="flex justify-between items-start mb-2">
                                <div className="flex items-center gap-2">
                                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm">
                                        W{weekData.week}
                                    </div>
                                    <span className="font-semibold text-sm flex items-center gap-1.5 line-clamp-1">
                                        {getPhaseIcon(weekData.phase)}
                                        {weekData.phase}
                                    </span>
                                </div>
                            </div>

                            <p className="text-sm text-muted-foreground flex-grow mb-3 mt-1 line-clamp-3 group-hover:line-clamp-none transition-all">
                                {weekData.action}
                            </p>

                            <div className="mt-auto pt-3 border-t flex items-center justify-between">
                                <span className="text-xs text-muted-foreground flex items-center gap-1">
                                    <Droplets className="w-3.5 h-3.5 text-blue-500" />
                                    Water Need:
                                </span>
                                <Badge className={getWaterBadgeColor(weekData.water_need)}>
                                    {weekData.water_need}
                                </Badge>
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
};
