"use client";
import { BrainCog, Wrench, Sparkles, Code2 } from "lucide-react";
import { ShowcaseSection } from "../showcaseSection";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";

const features = [
  {
    icon: <BrainCog className="w-6 h-6 text-indigo-400" />,
    title: "Flaw Detection",
    description:
      "Automatically analyze your UI/UX designs to uncover usability flaws and weak points.",
  },
  {
    icon: <Wrench className="w-6 h-6 text-indigo-400" />,
    title: "Tailored Suggestions",
    description:
      "Receive personalized improvement tips based on best practices and design principles.",
  },
  {
    icon: <Sparkles className="w-6 h-6 text-indigo-400" />,
    title: "Optimized Redesign",
    description:
      "Let AI regenerate your design with optimized layouts and visual hierarchy—in seconds.",
  },
  {
    icon: <Code2 className="w-6 h-6 text-indigo-400" />,
    title: "Code Access",
    description:
      "Access newly created design code both in React and HTML instantly at your fingertips.",
  },
];

const borderAnimation = cva(
  "[background:linear-gradient(45deg,#172033,theme(colors.slate.800)_50%,#172033)_padding-box,conic-gradient(from_var(--border-angle),theme(colors.slate.600/.48)_80%,_theme(colors.blue.500)_86%,_theme(colors.blue.300)_90%,_theme(colors.blue.500)_94%,_theme(colors.slate.600/.48))_border-box] animate-border"
);

export default function FeaturesSection() {
  return (
    <ShowcaseSection
      title="Powerful Features"
      description="Transform your design workflow with AI-powered tools that analyze, improve, and rebuild your UI instantly.
From flaw detection to code-ready redesigns."
    >
      <div className="max-w-6xl mx-auto px-6 mb-4">
        <div className="grid md:grid-cols-2 gap-10">
          {features.map((feature, index) => (
            <div
              key={index}
              className={cn(
                "bg-zinc-800 rounded-2xl p-6 shadow-md hover:shadow-indigo-500/20 transition duration-300",
                borderAnimation()
              )}
            >
              <div className="flex items-center space-x-4 mb-4">
                <div className="p-3 bg-zinc-700 rounded-full">{feature.icon}</div>
                <h3 className="text-xl font-semibold">{feature.title}</h3>
              </div>
              <p className="text-zinc-400">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </ShowcaseSection>
  );
}
