import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen } from "lucide-react";
import { motion } from "framer-motion";

type Instruction = {
    id : number;
    title : string;
    description : string;

};

const staticInstructions: Instruction[] = [
  {
    id: 1,
    title: "Preparing a screenshot",
    description:
      "Take a screenshot of the financial chart from the trading platform. The image must contain financial information based on 15-minute candles from 2:00 p.m. to 3:45 p.m. on the given day. Make sure that the chart is clear on a white background and shows only price candles.",
  },
  {
    id: 2,
    title: "Upload image",
    description:
      "Upload a screenshot using the 'Import Screenshot' section. You can drag and drop the file or click 'Select file'.",
  },
  {
    id: 3,
    title: "Run CNN analysis",
    description:
      "After uploading the image, click the 'Run CNN analysis' button to start the technical analysis process.",
  },
  {
    id: 4,
    title: "Interpretation of results",
    description:
      "Analyze the trend forecasts and investment recommendations you have received.",
  },
  {
    id: 5,
    title: "Risk management",
    description:
      "Please pay particular attention to the 'Risk Factors' section before making an investment decision.",
  },
];

interface InstructionItemProps {
  instruction: Instruction;
  stepNumber: number;
}


function InstructionItem({ instruction, stepNumber }: InstructionItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gray-50/70 rounded-lg p-4 border border-gray-200"
    >
      <div className="flex items-center gap-3 mb-2">
        <div className="w-6 h-6 bg-amber-600 rounded-full flex items-center justify-center flex-shrink-0">
          <span className="text-white text-xs font-bold">{stepNumber}</span>
        </div>
        <h3 className="text-gray-800 font-semibold">{instruction.title}</h3>
      </div>
      <p className="text-gray-600 text-sm leading-relaxed ml-9">
        {instruction.description}
      </p>
    </motion.div>
  );
}

export default function InstructionsPanel() {
  return (
    <Card className="bg-white border-gray-200 shadow-sm">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-gray-800 flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-white" />
            </div>
            Instruction
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 max-h-[450px] overflow-y-auto">
        <div className="space-y-3">
          {staticInstructions.map((instruction, index) => (
            <InstructionItem
              key={instruction.id}
              instruction={instruction}
              stepNumber={index + 1}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
