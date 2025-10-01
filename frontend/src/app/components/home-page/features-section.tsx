import React from "react";
import { Brain, Shield, Zap, Globe, Users, LineChart } from "lucide-react";
import { motion } from "motion/react";

const features = [
    {
        icon : Brain,
        title : "Intelligent ML analysis",
        description : "Advanced machine learning algorithms analyze and predict in real-time."
    },
    {
        icon : LineChart,
        title : "Real-time analysis",
        description : "Receive up-to-date forecasts and market analyses in real-time."
    },
    {
        icon : Globe,
        title : "Global markets",
        description: "Coverage of all major global markets - stocks, forex, cryptocurrencies, commodities."
    },

]

export default function FeaturesSection() {
    return (
        <section className="py-24 bg-white">
            <div className="max-w-7xl mx-auto px-6">
                <div className="text-center mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-4xl lg:text-5xl font-bold text-slate-900 mb-6">
                        Why choose <span className="text-blue-600">ForeStock</span>?
                        </h2>
                        <p className="text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
                            Our platform combines the latest AI technologies with deep knowledge of financial markets,
                            providing you with the tools you need to make informed investment decisions.
                        </p>
                    </motion.div>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {features.map((feature, index) => (
                        <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: index * 0.1 }}
                        viewport={{ once: true }}
                        className="group"
                        >
                            <div className="bg-slate-50 rounded-2xl p-8 h-full transition-all duration-300 hover:bg-white hover:shadow-xl hover:shadow-blue-100/50 border border-transparent hover:border-blue-100">
                                <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mb-6 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                                    <feature.icon className="w-7 h-7 text-blue-600 group-hover:text-white" />
                                </div>

                                <h3 className="text-xl font-bold text-slate-900 mb-4">
                                {feature.title}
                                </h3>

                                <p className="text-slate-600 leading-relaxed">
                                {feature.description}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    )
}

