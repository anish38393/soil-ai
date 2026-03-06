import { useState } from "react";
import { Sprout, Microscope } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import SoilInputForm from "@/components/SoilInputForm";
import SoilHealthScore from "@/components/SoilHealthScore";
import CropRecommendations from "@/components/CropRecommendations";
import FertilizerRecommendations from "@/components/FertilizerRecommendations";
import SustainableTips from "@/components/SustainableTips";
import SoilCharts from "@/components/SoilCharts";
import CropSustainability from "@/components/CropSustainability";
import GlobalVoiceAssistant from "@/components/GlobalVoiceAssistant";
import { SmartCalendar } from "@/components/SmartCalendar";
import { type SoilData, type SoilAnalysisResult } from "@/lib/soil-analysis";
import { useReactToPrint } from "react-to-print";
import { PrintableReport } from "@/components/PrintableReport";
import { useRef } from "react";

const Index = () => {
  const [result, setResult] = useState<SoilAnalysisResult | null>(null);
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: "AgriSoil_Monthly_Report",
  });

  const handleAnalyze = async (data: SoilData) => {
    try {
      const [healthRes, cropRes, fertRes, tipsRes, susRes] = await Promise.all([
        fetch('http://localhost:5000/api/soil-health', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }),
        fetch('http://localhost:5000/api/crop-recommendation', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }),
        fetch('http://localhost:5000/api/fertilizer-advice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }),
        fetch('http://localhost:5000/api/sustainability-tips', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, soil_condition: "poor" }) }),
        fetch('http://localhost:5000/api/crop-sustainability', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      ]);

      if (!healthRes.ok || !cropRes.ok || !fertRes.ok || !tipsRes.ok || !susRes.ok) {
        throw new Error("Backend API error.");
      }

      const health = await healthRes.json();
      const cropsData = await cropRes.json();
      const fertData = await fertRes.json();
      const tipsData = await tipsRes.json();
      const susData = await susRes.json();

      const overallStatus = (health.soil_condition || 'poor').toLowerCase() as "good" | "moderate" | "poor";

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const mapParam = (paramName: keyof SoilData, backendData: Record<string, { score?: number }>, originalData: any) => {
        const score = backendData[paramName]?.score || 0;
        const val = originalData[paramName] || 0;
        let stat = "poor";
        if (score >= 75) stat = "good";
        else if (score >= 45) stat = "moderate";
        return {
          value: Number(val),
          score: score,
          status: stat as "good" | "moderate" | "poor",
          message: `Score is ${score}/100`
        };
      };

      const finalResult: SoilAnalysisResult = {
        status: overallStatus,
        score: health.soil_health_score,
        details: {
          ph: mapParam('ph', health.details, data),
          moisture: mapParam('moisture', health.details, data),
          nitrogen: mapParam('nitrogen', health.details, data),
          phosphorus: mapParam('phosphorus', health.details, data),
          potassium: mapParam('potassium', health.details, data),
        },
        crops: cropsData.recommended_crops,
        sustainability: susData,
        fertilizers: fertData.recommendations.map((f: { name: string; type: string; reason?: string; description?: string }) => ({
          name: f.name,
          type: f.type,
          reason: f.reason || f.description || ""
        })),
        tips: tipsData.tips,
        climateNote: `ML Predicted Yield for ${cropsData.recommended_crops[0]}: ${cropsData.predicted_yield_per_acre} tons/acre`
      };

      setResult(finalResult);
    } catch (err) {
      console.error("Failed to execute backend analysis:", err);
      toast.error("Failed to analyze soil. Please ensure the backend server is running on port 5000.");
    }
  };

  const handleVoiceAction = (action: { type: string; payload: unknown }) => {
    if (action.type === 'UPDATE_SOIL') {
      window.dispatchEvent(new CustomEvent('update-soil', { detail: action.payload }));
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center">
              <Sprout className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-serif leading-tight">AgriSoil</h1>
              <p className="text-xs text-muted-foreground">Smart Soil Health Analyzer</p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3">
            {result && (
              <Button onClick={() => handlePrint()} variant="secondary" size="sm" className="gap-2">
                Download PDF Report
              </Button>
            )}
            <Link to="/disease">
              <Button variant="outline" size="sm" className="gap-2">
                <Microscope className="w-4 h-4" />
                Disease AI
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Hero */}
        {!result && (
          <div className="text-center mb-10 animate-fade-in">
            <h2 className="text-4xl md:text-5xl font-serif mb-3 text-foreground">
              Know Your Soil,<br />Grow Better Crops
            </h2>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Enter your soil parameters to get instant health analysis, crop suggestions,
              fertilizer recommendations, and sustainable farming tips.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Input Form */}
          <div className={result ? "lg:col-span-4 space-y-8" : "lg:col-span-6 lg:col-start-4 space-y-8"}>
            <SoilInputForm onAnalyze={handleAnalyze} />
          </div>

          {/* Results */}
          {result && (
            <div className="lg:col-span-8 space-y-6">
              <SoilHealthScore result={result} />
              {result.sustainability && <CropSustainability sustainability={result.sustainability} />}
              <SoilCharts result={result} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <CropRecommendations crops={result.crops} climateNote={result.climateNote} />
                <FertilizerRecommendations fertilizers={result.fertilizers} />
              </div>
              <SmartCalendar
                crop={result.crops && result.crops.length > 0 ? result.crops[0] : ""}
                location={result.sustainability?.weather_data ? null : null /* Location handled broadly via default fetch if empty */}
              />
              <SustainableTips tips={result.tips} />
            </div>
          )}
        </div>
      </main>

      {/* Hidden Printable Report */}
      {result && (
        <PrintableReport ref={printRef} result={result} />
      )}

      {/* Global Voice Assistant */}
      <GlobalVoiceAssistant
        context={{ analysis_results: result }}
        onAction={handleVoiceAction}
      />
    </div>
  );
};

export default Index;
