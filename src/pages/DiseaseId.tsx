import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, Leaf, AlertTriangle, CheckCircle2, Loader2, Microscope } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import GlobalVoiceAssistant from "@/components/GlobalVoiceAssistant";

interface DiseaseResult {
    diagnosis: string;
    confidence: string;
    treatment_steps: string[];
}

export default function DiseaseId() {
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [result, setResult] = useState<DiseaseResult | null>(null);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (!file.type.startsWith("image/")) {
                toast.error("Please select a valid image file.");
                return;
            }
            setSelectedImage(file);
            setPreviewUrl(URL.createObjectURL(file));
            setResult(null); // Reset previous results
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        const file = e.dataTransfer.files?.[0];
        if (file && file.type.startsWith("image/")) {
            setSelectedImage(file);
            setPreviewUrl(URL.createObjectURL(file));
            setResult(null);
        }
    };

    const analyzeImage = async () => {
        if (!selectedImage) return;

        setIsAnalyzing(true);
        const formData = new FormData();
        formData.append("image", selectedImage);

        try {
            const response = await fetch("http://localhost:5000/api/identify-disease", {
                method: "POST",
                body: formData,
            });

            if (!response.ok) {
                let errorMessage = "Failed to analyze image";
                try {
                    const errorData = await response.json();
                    if (errorData && errorData.error) {
                        errorMessage = errorData.error;
                    }
                } catch (e) {
                    // Ignore JSON parse errors if response is not JSON
                }
                throw new Error(errorMessage);
            }

            const data = await response.json();
            if (data.error) throw new Error(data.error);

            setResult(data);
            toast.success("Analysis complete!");
        } catch (error) {
            console.error(error);
            toast.error(error instanceof Error ? error.message : "An error occurred during analysis.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    return (
        <div className="min-h-screen bg-background pb-12 animate-fade-in">
            {/* Header */}
            <header className="bg-primary/5 border-b border-primary/10 py-8 px-6 mb-8">
                <div className="max-w-4xl mx-auto flex items-center gap-4">
                    <div className="p-3 bg-primary/20 rounded-full">
                        <Microscope className="w-8 h-8 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold font-serif text-foreground">AI Disease Identification</h1>
                        <p className="text-muted-foreground mt-1">Upload a photo of a crop leaf or pest for instant analysis and treatment.</p>
                    </div>
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-6 grid gap-8 md:grid-cols-2">
                {/* Upload Section */}
                <section className="space-y-6">
                    <Card className="border-2 border-primary/10 overflow-hidden shadow-md">
                        <CardHeader className="bg-muted/30 border-b border-border">
                            <CardTitle className="flex items-center gap-2">
                                <Upload className="w-5 h-5" /> Image Upload
                            </CardTitle>
                            <CardDescription>Drag and drop or click to select an image</CardDescription>
                        </CardHeader>
                        <CardContent className="p-6">
                            <div
                                className={`relative border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center transition-colors
                  ${previewUrl ? 'border-primary/50 bg-primary/5' : 'border-border hover:border-primary/50 hover:bg-muted/50'}`}
                                onDragOver={handleDragOver}
                                onDrop={handleDrop}
                            >
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                    disabled={isAnalyzing}
                                />

                                {previewUrl ? (
                                    <div className="space-y-4 w-full">
                                        <img src={previewUrl} alt="Preview" className="mx-auto max-h-48 rounded-lg object-cover shadow-sm" />
                                        <p className="text-sm text-muted-foreground">Click or drag a new image to replace</p>
                                    </div>
                                ) : (
                                    <div className="space-y-3 pointer-events-none">
                                        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
                                            <Leaf className="w-8 h-8 text-muted-foreground" />
                                        </div>
                                        <div>
                                            <p className="font-medium">Drop your image here</p>
                                            <p className="text-sm text-muted-foreground mt-1">Supports JPG, PNG, WebP</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <Button
                                className="w-full mt-6"
                                size="lg"
                                disabled={!selectedImage || isAnalyzing}
                                onClick={analyzeImage}
                            >
                                {isAnalyzing ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Analyzing Image...
                                    </>
                                ) : (
                                    <>
                                        <Microscope className="mr-2 h-5 w-5" /> Analyze with Gemini Vision
                                    </>
                                )}
                            </Button>
                        </CardContent>
                    </Card>
                </section>

                {/* Results Section */}
                <section>
                    {!result && !isAnalyzing && (
                        <Card className="h-full border border-dashed border-border bg-muted/20 flex flex-col items-center justify-center p-8 text-center min-h-[300px]">
                            <Microscope className="w-12 h-12 text-muted-foreground/50 mb-4" />
                            <h3 className="font-medium text-lg text-foreground">Awaiting Image</h3>
                            <p className="text-muted-foreground text-sm mt-2 max-w-[250px]">
                                Upload an image and run the analysis to see the diagnosis and organic treatment steps here.
                            </p>
                        </Card>
                    )}

                    {isAnalyzing && (
                        <Card className="h-full border-primary/20 bg-primary/5 flex flex-col items-center justify-center p-8 text-center min-h-[300px] animate-pulse">
                            <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
                            <h3 className="font-medium text-lg text-foreground">Gemini is looking...</h3>
                            <p className="text-muted-foreground text-sm mt-2">Connecting to Google Vision AI to identify anomalies.</p>
                        </Card>
                    )}

                    {result && !isAnalyzing && (
                        <Card className="h-full border-2 border-primary/20 shadow-md animate-fade-in overflow-hidden flex flex-col">
                            <div className="bg-primary text-primary-foreground p-5 flex items-start justify-between">
                                <div>
                                    <h3 className="font-semibold text-lg flex items-center gap-2">
                                        <CheckCircle2 className="w-5 h-5" /> Diagnosis Complete
                                    </h3>
                                    <p className="text-primary-foreground/80 text-sm mt-1">Confidence: {result.confidence}</p>
                                </div>
                                <Badge variant="secondary" className="bg-background text-foreground shrink-0 mt-1">
                                    AI Generated
                                </Badge>
                            </div>

                            <CardContent className="p-6 flex-1 flex flex-col gap-6">
                                <div>
                                    <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">Issue Identified</h4>
                                    <p className="text-lg font-medium leading-relaxed">
                                        {result.diagnosis}
                                    </p>
                                </div>

                                <div className="flex-1 bg-muted/30 rounded-lg p-5 border border-border">
                                    <h4 className="flex items-center gap-2 text-sm font-semibold mb-4 text-foreground">
                                        <AlertTriangle className="w-4 h-4 text-amber-500" /> Recommended Treatment
                                    </h4>
                                    <ul className="space-y-3">
                                        {result.treatment_steps.map((step, idx) => (
                                            <li key={idx} className="flex gap-3 text-sm">
                                                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary font-medium text-xs shrink-0">
                                                    {idx + 1}
                                                </span>
                                                <span className="leading-relaxed">{step}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </section>
            </main>

            {/* Global Voice Assistant */}
            <GlobalVoiceAssistant context={{ disease_analysis_results: result }} />
        </div>
    );
}
