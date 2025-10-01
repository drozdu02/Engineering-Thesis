'use client';
import React from "react";
import HeroSection from "../components/home-page/hero-section";
import FeaturesSection from "../components/home-page/features-section";
import Footer from "../components/home-page/footer";
import InstructionSection from "../components/home-page/instruction-section";

export default function HomePage() {
    return (
        <div className="min-h-screen">
            <HeroSection />
            <FeaturesSection />
            <InstructionSection />
            <Footer />
        </div>
    )
}