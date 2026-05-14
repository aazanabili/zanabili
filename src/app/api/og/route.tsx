import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

// GET /api/og?title=My+Project&subtitle=Full+Stack+App&type=project|blog|default
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const title = searchParams.get('title') || 'Zanabili.dev';
    const subtitle = searchParams.get('subtitle') || 'Senior Full Stack Engineer';
    const type = searchParams.get('type') || 'default'; // project | blog | default

    const accentColor = '#00f2ea'; // --primary neon cyan

    const badgeLabel: Record<string, string> = {
        project: '🚀 Project',
        blog: '✍️ Blog Post',
        default: '💻 Portfolio',
    };

    return new ImageResponse(
        (
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    width: '100%',
                    height: '100%',
                    backgroundColor: '#09090b', // zinc-950
                    fontFamily: 'sans-serif',
                    position: 'relative',
                    overflow: 'hidden',
                }}
            >
                {/* Background grid pattern */}
                <div
                    style={{
                        position: 'absolute',
                        inset: 0,
                        backgroundImage: `
                            linear-gradient(rgba(0,242,234,0.04) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(0,242,234,0.04) 1px, transparent 1px)
                        `,
                        backgroundSize: '60px 60px',
                    }}
                />
                {/* Top glow */}
                <div
                    style={{
                        position: 'absolute',
                        top: -100,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: 600,
                        height: 300,
                        borderRadius: '50%',
                        background: 'radial-gradient(ellipse, rgba(0,242,234,0.15) 0%, transparent 70%)',
                    }}
                />

                {/* Content */}
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        flex: 1,
                        padding: '60px 80px',
                        position: 'relative',
                        justifyContent: 'space-between',
                    }}
                >
                    {/* Top: site name */}
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                        }}
                    >
                        <div
                            style={{
                                width: 36,
                                height: 36,
                                borderRadius: 8,
                                background: accentColor,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 20,
                                color: '#000',
                                fontWeight: 900,
                            }}
                        >
                            Z
                        </div>
                        <span style={{ color: '#ffffff', fontSize: 22, fontWeight: 700, letterSpacing: -0.5 }}>
                            zanabili.dev
                        </span>
                    </div>

                    {/* Middle: main content */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                        {/* Badge */}
                        <div
                            style={{
                                display: 'flex',
                                width: 'fit-content',
                                padding: '6px 16px',
                                borderRadius: 999,
                                border: `1px solid ${accentColor}40`,
                                background: `${accentColor}15`,
                                color: accentColor,
                                fontSize: 14,
                                fontWeight: 600,
                            }}
                        >
                            {badgeLabel[type] || badgeLabel.default}
                        </div>

                        {/* Title */}
                        <div
                            style={{
                                fontSize: title.length > 40 ? 44 : 56,
                                fontWeight: 900,
                                color: '#ffffff',
                                lineHeight: 1.1,
                                letterSpacing: -2,
                                maxWidth: 860,
                            }}
                        >
                            {title}
                        </div>

                        {/* Subtitle */}
                        <div
                            style={{
                                fontSize: 22,
                                color: `${accentColor}cc`,
                                fontWeight: 500,
                                maxWidth: 680,
                                lineHeight: 1.4,
                            }}
                        >
                            {subtitle}
                        </div>
                    </div>

                    {/* Bottom: footer */}
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            borderTop: '1px solid rgba(255,255,255,0.08)',
                            paddingTop: 20,
                        }}
                    >
                        <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14 }}>
                            Senior Full Stack Engineer
                        </span>
                        <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: 14 }}>
                            my.zanabili.dev
                        </span>
                    </div>
                </div>

                {/* Right side accent bar */}
                <div
                    style={{
                        position: 'absolute',
                        right: 0,
                        top: '15%',
                        bottom: '15%',
                        width: 4,
                        borderRadius: 4,
                        background: `linear-gradient(to bottom, transparent, ${accentColor}, transparent)`,
                    }}
                />
            </div>
        ),
        {
            width: 1200,
            height: 630,
        }
    );
}
