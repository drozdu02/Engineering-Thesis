import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
    return {
        name : "Forestock Financial Analytics Platform",
        short_name : "Forestock",
        description : "A cutting-edge financial analytics platform that leverages AI to provide real-time market insights, predictive analytics, and personalized investment strategies.",
        start_url : "/login",
        display : "standalone",
        background_color : "#ffffff",
        theme_color : "#000000",
        icons : [
            {
                src : "/forestock.ico",
                sizes : "any",
                type : "image/x-icon"
            },
            {
                src : "/forestock-logo.png",
                sizes : "192x192",
                type : "image/png"
            },
        ],
    }
}