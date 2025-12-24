"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { cn } from "@/frontend/lib/utils";

interface TimelineItemProps {
    title: string;
    description: string;
    date: string;
    index: number;
}

const TimelineItem = ({ title, description, date, index }: TimelineItemProps) => {
    const itemRef = useRef<HTMLDivElement>(null);
    const isEven = index % 2 === 0;

    return (
        <motion.div
            ref={itemRef}
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5, delay: index * 0.2 }}
            className={cn(
                "relative flex items-center justify-between md:justify-normal w-full mb-8 group",
                isEven ? "flex-row-reverse" : ""
            )}
        >
            {/* Content Side */}
            <div className="w-full md:w-5/12">
                <div className="p-6 bg-card border border-border/50 rounded-2xl shadow-lg hover:shadow-xl hover:border-primary/50 transition-all duration-300">
                    <span className="text-secondary-foreground text-sm font-mono mb-2 block">{date}</span>
                    <h3 className="text-xl font-bold mb-2 text-foreground group-hover:text-primary transition-colors">{title}</h3>
                    <div className="text-muted-foreground text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: description }} />
                </div>
            </div>

            {/* Center Line & Dot */}
            <div className="absolute left-4 md:left-1/2 -translate-x-1/2 flex flex-col items-center h-full sm:hidden md:flex">
                <div className="w-4 h-4 rounded-full bg-primary border-4 border-background z-10 shadow-[0_0_10px_rgba(var(--primary),0.5)] group-hover:scale-125 transition-transform duration-300" />
                <div className="w-0.5 h-full bg-border/50 -mt-2 group-last:hidden" />
            </div>

            {/* Spacer for alternating layout */}
            <div className="hidden md:block w-5/12" />
        </motion.div>
    );
};

export function ExperienceTimeline({ content }: { content: string }) {
    // Ideally, content should be structured data.
    // Since we are receiving a HTML string from the CMS, we might need to parse it or just render it simply if it's not structured.
    // However, the redesign implies a structured timeline.
    // For now, let's assume the "Experience" content passed is a general description, 
    // AND we might want to hardcode some timeline items OR parse the HTML if possible.
    // OR, we can just wrap the existing HTML content in a nice container if it's just text.

    // If the user wants a "Timeline", but we only have a blob of text, we can't magically make it a timeline unless we change the data model.
    // Given the prompt "Redesign About Me", and "ExperienceTimeline" component request, I will create a static/mock structure for now 
    // OR render the passed HTML content in a beautiful way if it's not a list.

    // Let's create a generic "Process/Journey" visualization wrapper if the content is just text.
    // BUT, the better approach for "Redesign" is to show what it COULD look like with structured data.
    // Let's render the passed content as the "Introduction" to the timeline, and add some placeholder/example timeline items 
    // if real structured data isn't available, or just style the content block beautifully.

    // Wait, the plan said "ExperienceTimeline... component". 
    // Let's make it accept the raw HTML and style it nicely, 
    // OR split it if it contains <li> tags?

    // Safer bet: Render the bulk content nicely, but visual enhancements around it.
    // Actually, let's just make the simple card version for the existing content, 
    // effectively acting as a single "timeline item" or just a fancy section.

    return (
        <div className="relative w-full py-10">
            {/* Vertical Line for the whole section */}
            <div className="absolute left-4 md:left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary/0 via-primary/50 to-primary/0" />

            <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="relative pl-12 md:pl-20 py-4"
            >
                <div className="absolute left-2.5 md:left-[29px] top-6 w-3 h-3 bg-primary rounded-full shadow-[0_0_15px_rgba(var(--primary),0.8)]" />

                <div className="bg-card/50 backdrop-blur-md border border-border/50 p-6 md:p-8 rounded-2xl shadow-sm hover:shadow-md transition-all">
                    <div
                        className="prose dark:prose-invert max-w-none text-muted-foreground prose-headings:text-foreground prose-a:text-primary"
                        dangerouslySetInnerHTML={{ __html: content }}
                    />
                </div>
            </motion.div>
        </div>
    );
}
