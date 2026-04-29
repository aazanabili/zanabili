import React from "react";

interface CatalogSectionProps {
    icon: string;
    title: string;
    description: string;
    items: {
        id: string;
        name: string;
        details: string;
        price: string;
    }[];
    colService: string;
    colDetails: string;
    colPrice: string;
}

export function CatalogSection({
    icon,
    title,
    description,
    items,
    colService,
    colDetails,
    colPrice,
}: CatalogSectionProps) {
    return (
        <section className="w-full">
            {/* Category header */}
            <div className="flex items-center gap-5 mb-8">
                <div className="p-3 md:p-4 rounded-2xl bg-primary/10 border border-primary/20 shadow-[0_0_20px_rgba(var(--color-primary),0.15)] flex items-center justify-center shrink-0">
                    <span className="text-3xl md:text-4xl select-none leading-none" aria-hidden="true">{icon}</span>
                </div>
                <div>
                    <h2 className="text-2xl md:text-3xl font-black tracking-tight text-foreground">{title}</h2>
                    {description && (
                        <p className="text-muted-foreground text-sm md:text-base leading-relaxed mt-2 max-w-3xl">
                            {description}
                        </p>
                    )}
                </div>
            </div>

            {/* Responsive Card/Row List */}
            <div className="flex flex-col gap-4">
                {/* Optional Headers for Desktop (hidden on mobile) */}
                {items.length > 0 && (
                    <div className="hidden md:flex px-8 pb-2 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                        <div className="w-1/3 pe-6">{colService}</div>
                        <div className="w-1/2 pe-6">{colDetails}</div>
                        <div className="w-1/6 text-end">{colPrice}</div>
                    </div>
                )}

                {items.map((item) => (
                    <div 
                        key={item.id} 
                        className="group relative rounded-2xl border border-border/40 bg-card/80 dark:bg-card/20 hover:bg-card dark:hover:bg-card/40 hover:border-primary/60 dark:hover:border-primary/40 transition-all duration-300 overflow-hidden backdrop-blur-md"
                    >
                        {/* Glow effect on hover */}
                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 bg-gradient-to-r from-primary/5 via-transparent to-secondary/5 transition-opacity duration-500 pointer-events-none" />
                        
                        <div className="relative z-10 p-6 md:px-8 flex flex-col md:flex-row md:items-center gap-4 md:gap-6">
                            {/* Service Name */}
                            <div className="md:w-1/3 shrink-0">
                                <h3 className="text-lg md:text-xl font-bold text-foreground group-hover:text-primary transition-colors duration-300">
                                    {item.name}
                                </h3>
                                {/* Mobile-only Details Header */}
                                <div className="md:hidden mt-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                    {colDetails}
                                </div>
                            </div>
                            
                            {/* Details */}
                            <div 
                                className="md:w-1/2 grow text-muted-foreground text-sm leading-relaxed prose prose-sm dark:prose-invert max-w-none" 
                                dangerouslySetInnerHTML={{ __html: item.details }} 
                            />
                            
                            {/* Price */}
                            <div className="md:w-1/6 shrink-0 flex flex-col md:items-end mt-4 md:mt-0 border-t border-border/40 md:border-t-0 pt-4 md:pt-0">
                                {/* Mobile-only Price Header */}
                                <div className="md:hidden mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                    {colPrice}
                                </div>
                                <div className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-primary/10 text-primary font-bold border border-primary/20 shadow-[0_0_10px_rgba(var(--color-primary),0.1)] group-hover:shadow-[0_0_20px_rgba(var(--color-primary),0.25)] transition-all duration-300 whitespace-nowrap">
                                    {item.price}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
                
                {items.length === 0 && (
                    <div className="p-12 text-center rounded-2xl border border-dashed border-border/60 bg-card/10 text-muted-foreground">
                        —
                    </div>
                )}
            </div>
        </section>
    );
}
