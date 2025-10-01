'use client';
import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, TrendingUp, BarChart3 } from "lucide-react";
import { MotionConfig, motion, AnimatePresence } from "motion/react"
import { useRouter } from "next/navigation";
export default function HeroSection() {
    const router = useRouter();


    return (
        <section className="relative overflow-hidden bg-gradient-to-br from-white via-blue-50/30 to-slate-50">
            <div className="absolute inset-0 bg-grid-slate-100 bg-[size:40px_40px] opacity-40" />
            <div className="absolute top-0 right-0 w-96 h-96 bg-blue-100 rounded-full blur-3xl opacity-20 transform translate-x-32 -translate-y-32" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-100 rounded-full blur-3xl opacity-15 transform -translate-x-24 translate-y-24" />

            <div className="relative max-w-7xl mx-auto px-6 sm:px-6 lg:px-8 py-24 lg:py-32">
                <div className="grid lg:grid-cols-2 gap-16 items-center">
                    <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8,  }}
                    className="space-y-8"
                    >
                    <div className="space-y-6">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-100 rounded-full text-sm font-medium text-blue-700">
                            <TrendingUp className="w-4 h-4" />
                            Forecasting the future of markets
                        </div>

                        <h1 className="text-5xl lg:text-6xl font-bold text-slate-900 leading-tight">
                            <span className="block">Intelligent</span>
                            <span className="block text-blue-600">forecasts</span>
                            <span className="block">financial</span>
                        </h1>

                        <p className="text-xl text-slate-600 leading-relaxed max-w-lg">
                            ForeStock utilizes advanced AI algorithms to analyze financial markets
                            and deliver precise forecasts that help you make better investment decisions.
                        </p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4">
                        <Button onClick={() => router.push("/forecast")} size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300" >
                            Start analysis
                            <ArrowRight className="w-5 h-5 ml-2" />
                        </Button>
                        </div>


                    </motion.div>
                    <motion.div
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="relative"
                    >
                        <div className="relative bg-white rounded-3xl shadow-2xl p-8 border border-slate-100">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                            <BarChart3 className="w-6 h-6 text-blue-600" />
                            <span className="font-semibold text-slate-900">Forecast</span>
                            </div>
                        </div>

                        <div className="h-64 flex items-end gap-2">
                            {[40, 65, 45, 80, 70, 90, 85, 95, 75, 88, 92, 100].map((height, index) => (
                            <div
                                key={index}
                                className="flex-1 bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-sm opacity-80 hover:opacity-100 transition-opacity duration-200"
                                style={{ height: `${height}%` }}
                            />
                            ))}
                        </div>

                        <div className="mt-4 flex justify-between text-xs text-slate-500">
                            <span>Jan</span>
                            <span>Feb</span>
                            <span>Mar</span>
                            <span>Apr</span>
                            <span>May</span>
                            <span>Jun</span>
                        </div>
                        </div>

                        <div className="absolute -top-4 -right-4 bg-white rounded-xl shadow-lg p-4 border border-slate-100">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                            <span className="text-sm font-medium text-slate-700">Service Available</span>
                        </div>
                        </div>

                    </motion.div>
                </div>
            </div>
        </section>
    );
}