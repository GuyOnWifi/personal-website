"use client";

import Image from "next/image";
import React from "react";
import { announceHover } from "./effects/Backdrop";

interface ExperienceItem {
    title: string;
    company: string;
    description?: React.ReactNode;
    // text after the link on the same line ("won <htn> with ai agents")
    after?: string;
    icon?: string;
    // single-colour logo: painted with the theme's foreground instead of its own fill
    iconMono?: boolean;
    link?: string;
    type: "job" | "project" | "header";
}

interface ExperienceListProps {
    items: ExperienceItem[];
    sectionTitle?: string;
}

export default function ExperienceList({ items, sectionTitle }: ExperienceListProps) {
    return (
        <section className="mb-6">
                {sectionTitle && (
                    <h2 className="text-base font-bold flex items-center gap-2 mb-2">
                        <span className="hero-moon text-accent animate-pulse">❄</span>
                        <img src="/strawberry.svg" alt="" width={12} height={12} className="hero-sun" /> {sectionTitle}
                    </h2>
                )}

                <div className="space-y-1.5 ml-2">
                    {items.map((item, index) => (
                        <div
                            key={index}
                            // Staggered slide-in, as a CSS animation (.xp-in in
                            // globals.css): it starts with the first paint, needs
                            // no JS (it used to wait for framer-motion to hydrate)
                            // and only touches opacity/transform.
                            className="group xp-in"
                            style={{ animationDelay: `${index * 0.1}s` }}
                            {...(item.link
                                ? {
                                      onPointerEnter: () =>
                                          announceHover({ link: item.link!, icon: item.icon, mono: item.iconMono }),
                                      onPointerLeave: () => announceHover(null),
                                      onFocus: () =>
                                          announceHover({ link: item.link!, icon: item.icon, mono: item.iconMono }),
                                      onBlur: () => announceHover(null),
                                  }
                                : {})}
                        >
                            {item.type === "header" ? (
                                <div className="italic text-base opacity-80 mb-2">
                                    {item.title}
                                </div>
                            ) : (
                                <div className="flex items-start gap-2 text-[1.02rem] mt-1">
                                    <span className="opacity-40 group-hover:opacity-100 transition-opacity mt-1">↳</span>
                                    <div className="flex flex-col">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="opacity-70">{item.title}</span>
                                            {/* logo and link wrap as one: never split across lines */}
                                            <span className="inline-flex items-center gap-2 whitespace-nowrap">
                                                {item.icon && item.iconMono ? (
                                                    <span
                                                        role="img"
                                                        aria-label={`${item.company || item.title} logo`}
                                                        className="w-5 h-5 bg-foreground"
                                                        style={{
                                                            mask: `url(${item.icon}) center / contain no-repeat`,
                                                            WebkitMask: `url(${item.icon}) center / contain no-repeat`,
                                                        }}
                                                    />
                                                ) : item.icon && (
                                                    <Image
                                                        src={item.icon}
                                                        alt={`${item.company || item.title} logo`}
                                                        width={20}
                                                        height={20}
                                                        className="w-5 h-5 object-contain"
                                                        unoptimized={item.icon.endsWith(".svg")}
                                                    />
                                                )}
                                                {item.company && (() => {
                                                    const isInternal = item.link?.startsWith("/");
                                                    return (
                                                        <a
                                                            href={item.link || "#"}
                                                            {...(isInternal ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                                                            className="fx-link relative font-semibold underline decoration-foreground/20 decoration-1 underline-offset-4 hover:decoration-accent transition-all cursor-pointer"
                                                        >
                                                            {item.company}
                                                        </a>
                                                    );
                                                })()}
                                            </span>
                                            {item.after && <span className="opacity-70">{item.after}</span>}
                                        </div>
                                        {item.description && (
                                            <p className="opacity-60 mt-0.5 leading-snug text-[0.9rem] max-w-xl">
                                                {item.description}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
        </section>
    );
}
