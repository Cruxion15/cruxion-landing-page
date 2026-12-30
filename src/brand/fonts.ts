import { JetBrains_Mono, Lexend } from "next/font/google";
const lexend = Lexend({ subsets: ["latin"], variable: "--font-lexend", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-jetbrains", display: "swap" });
export const fontVars = `${lexend.variable} ${mono.variable}`;
