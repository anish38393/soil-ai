import React from 'react';
import { type SoilAnalysisResult, type SoilData } from "@/lib/soil-analysis";
import { Sprout } from "lucide-react";

interface PrintableReportProps {
    result: SoilAnalysisResult;
    inputData?: SoilData;
}

export const PrintableReport = React.forwardRef<HTMLDivElement, PrintableReportProps>(({ result, inputData }, ref) => {
    return (
        <div ref={ref} className="p-10 max-w-[800px] mx-auto bg-white text-black font-sans hidden-print-show">
            {/* Header */}
            <div className="flex items-center gap-4 border-b-2 border-green-700 pb-6 mb-8">
                <Sprout className="w-12 h-12 text-green-700" />
                <div>
                    <h1 className="text-3xl font-bold text-green-800 m-0">Smart Soil Advisor</h1>
                    <p className="text-gray-600 text-sm mt-1">Monthly Farm Health & AI Recommendation Report</p>
                </div>
                <div className="ml-auto text-right text-sm text-gray-500">
                    <p>Date: {new Date().toLocaleDateString()}</p>
                    <p>Status: <span className="uppercase font-bold text-green-700">{result.status}</span></p>
                </div>
            </div>

            <div className="space-y-8">
                {/* Soil Health Section */}
                <section>
                    <h2 className="text-xl font-bold border-b pb-2 mb-4 text-gray-800">1. Soil Health Analysis</h2>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                            <p className="font-semibold text-lg">Overall Health Score: {result.score} / 100</p>
                        </div>
                        {Object.entries(result.details).map(([key, detail]) => (
                            <div key={key} className="bg-gray-50 p-3 rounded border">
                                <p className="font-semibold capitalize">{key}</p>
                                <p>Value: {detail.value} | Score: {detail.score}/100</p>
                                <p className={`text-sm font-bold ${detail.status === 'good' ? 'text-green-600' : 'text-red-600'}`}>
                                    Status: {detail.status}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* AI Crop Recommendations */}
                <section>
                    <h2 className="text-xl font-bold border-b pb-2 mb-4 text-gray-800">2. AI Crop Recommendations</h2>
                    <div className="bg-green-50 p-4 rounded border border-green-200">
                        <p className="mb-2 font-medium">Primarily Recommended Crops:</p>
                        <ul className="list-disc pl-5 mb-4">
                            {result.crops.map((crop, idx) => (
                                <li key={idx} className="font-semibold">{crop}</li>
                            ))}
                        </ul>
                        {result.climateNote && (
                            <p className="text-sm italic text-gray-700 border-t pt-2 mt-2">{result.climateNote}</p>
                        )}
                    </div>
                </section>

                {/* Custom Fertilizers */}
                <section>
                    <h2 className="text-xl font-bold border-b pb-2 mb-4 text-gray-800">3. Custom Fertilizer Schedule</h2>
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-100">
                                <th className="border p-2">Fertilizer Name</th>
                                <th className="border p-2">Type</th>
                                <th className="border p-2">Reasoning</th>
                            </tr>
                        </thead>
                        <tbody>
                            {result.fertilizers.map((fert, idx) => (
                                <tr key={idx}>
                                    <td className="border p-2 font-medium">{fert.name}</td>
                                    <td className="border p-2 text-sm">{fert.type}</td>
                                    <td className="border p-2 text-sm text-gray-700">{fert.reason}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>

                {/* Sustainability & Tips */}
                <section>
                    <h2 className="text-xl font-bold border-b pb-2 mb-4 text-gray-800">4. Sustainability Strategies</h2>
                    <div className="bg-blue-50 p-4 rounded border border-blue-200 mb-4">
                        <ul className="list-disc pl-5 space-y-2 text-sm text-gray-800">
                            {result.tips.map((tip, idx) => (
                                <li key={idx}>{tip}</li>
                            ))}
                        </ul>
                    </div>
                    {result.sustainability && (
                        <div className="text-sm bg-gray-50 border p-3 rounded">
                            <p className="font-bold">AI Sustainability Metric:</p>
                            <p>Level: <span className="uppercase">{result.sustainability.sustainability_level}</span></p>
                            <p>Weather Risk: {result.sustainability.weather_risk}</p>
                        </div>
                    )}
                </section>

                {/* Footer */}
                <div className="mt-12 pt-4 border-t text-center text-xs text-gray-400">
                    <p>Generated organically by Smart Soil Advisor • Powered by Google Gemini AI</p>
                </div>
            </div>
        </div>
    );
});

PrintableReport.displayName = 'PrintableReport';
