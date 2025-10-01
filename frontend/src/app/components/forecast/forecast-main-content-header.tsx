import { motion } from "motion/react";
export default function ForecastMainContentHeader(){
    return (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Financial Forecasting</h1>
            <p className="text-slate-600">Predictive analytics using advanced models</p>
        </motion.div>
    );
};