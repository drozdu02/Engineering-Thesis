import React from "react";
import { Upload, Cpu, BarChart, CheckCircle } from "lucide-react";
import { MotionConfig, motion, AnimatePresence } from "motion/react"

const steps = [
  {
    icon: Upload,
    title: "1. Select instruments",
    description: "Specify the stocks, currencies, or other financial instruments you want to analyze."
  },
  {
    icon: Cpu,
    title: "2. AI Analysis",
    description: "Our algorithms process historical data and current market trends."
  },
  {
    icon: BarChart,
    title: "3. Get forecasts",
    description: "Receive detailed forecasts with confidence levels and recommendations."
  },
  {
    icon: CheckCircle,
    title: "4. Make decisions",
    description: "Leverage our analyses to make informed investment decisions."
  }
];

export default function InstructionSection() {
  return (
    <section className="py-24 bg-gradient-to-b from-slate-50 to-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-bold text-slate-900 mb-6">
              How does <span className="text-blue-600">ForeStock</span> work?
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
              A simple, four-step process that guides you from selecting instruments
              to receiving accurate market forecasts.
            </p>
          </motion.div>
        </div>

        <div className="relative">
          <div className="absolute top-16 left-1/2 transform -translate-x-1/2 w-0.5 h-80 bg-gradient-to-b from-blue-200 to-transparent hidden lg:block" />

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: index % 2 === 0 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                viewport={{ once: true }}
                className={`flex ${index % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'} items-center gap-8`}
              >
                <div className="flex-1">
                  <div className="bg-white rounded-2xl p-8 shadow-lg border border-slate-100 relative">
                    <div className="absolute -top-4 -left-4 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-bold shadow-lg">
                      {index + 1}
                    </div>

                    <div className="flex items-start gap-6">
                      <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                        <step.icon className="w-6 h-6 text-blue-600" />
                      </div>

                      <div>
                        <h3 className="text-xl font-bold text-slate-900 mb-3">
                          {step.title}
                        </h3>
                        <p className="text-slate-600 leading-relaxed">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="hidden lg:block flex-1">
                  <div className="h-32 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border-2 border-dashed border-blue-200 flex items-center justify-center">
                    <step.icon className="w-16 h-16 text-blue-300" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}