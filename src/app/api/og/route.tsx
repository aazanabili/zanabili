import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

// GET /api/og?title=My+Project&subtitle=Full+Stack+App&type=project|blog|default
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const title = searchParams.get('title') || 'Zanabili.dev';
    const subtitle = searchParams.get('subtitle') || 'Senior Full Stack Engineer';
    const type = searchParams.get('type') || 'default'; // project | blog | default

    // Image endpoint: CSS tokens are unavailable inside ImageResponse, so the
    // design-token values are repeated here as literals.
    const bgColor = '#F5F5F7'; // --bg (light)
    const inkColor = '#1D1D1F'; // --ink
    const mutedColor = '#6E6E73'; // --ink-muted
    const accentColor = '#0071E3'; // --accent

    const badgeLabel: Record<string, string> = {
        project: 'Project',
        blog: 'Blog Post',
        default: 'Portfolio',
    };

    return new ImageResponse(
        (
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    width: '100%',
                    height: '100%',
                    backgroundColor: bgColor,
                    fontFamily: 'sans-serif',
                    position: 'relative',
                    overflow: 'hidden',
                }}
            >
                {/* Content */}
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        flex: 1,
                        padding: '64px 80px',
                        position: 'relative',
                        justifyContent: 'space-between',
                    }}
                >
                    {/* Top: wordmark */}
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                        }}
                    >
                        <div
                            style={{
                                width: 34,
                                height: 34,
                                borderRadius: 9,
                                background: accentColor,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 19,
                                color: '#FFFFFF',
                                fontWeight: 700,
                            }}
                        >
                            Z
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline' }}>
                            <span style={{ color: inkColor, fontSize: 23, fontWeight: 700, letterSpacing: -0.6 }}>
                                Zanabili
                            </span>
                            <span style={{ color: mutedColor, fontSize: 23, fontWeight: 500, letterSpacing: -0.6 }}>
                                .dev
                            </span>
                        </div>
                    </div>

                    {/* Middle: main content */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        {/* Badge — a row wrapper keeps the pill hugging its text
                            (satori rejects `width: fit-content`) */}
                        <div style={{ display: 'flex' }}>
                            <div
                                style={{
                                    display: 'flex',
                                    padding: '5px 14px',
                                    borderRadius: 999,
                                    background: 'rgba(0,113,227,0.10)',
                                    color: accentColor,
                                    fontSize: 15,
                                    fontWeight: 600,
                                    letterSpacing: 0.2,
                                }}
                            >
                                {badgeLabel[type] || badgeLabel.default}
                            </div>
                        </div>

                        {/* Title */}
                        <div
                            style={{
                                marginTop: 26,
                                fontSize: title.length > 40 ? 46 : 58,
                                fontWeight: 700,
                                color: inkColor,
                                lineHeight: 1.08,
                                letterSpacing: -2.6,
                                maxWidth: 880,
                            }}
                        >
                            {title}
                        </div>

                        {/* Accent rule */}
                        <div
                            style={{
                                marginTop: 30,
                                width: 56,
                                height: 4,
                                borderRadius: 2,
                                background: accentColor,
                            }}
                        />

                        {/* Subtitle */}
                        <div
                            style={{
                                marginTop: 24,
                                fontSize: 23,
                                color: mutedColor,
                                fontWeight: 400,
                                maxWidth: 700,
                                lineHeight: 1.45,
                                letterSpacing: -0.2,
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
                            borderTop: '1px solid rgba(29,29,31,0.10)',
                            paddingTop: 22,
                        }}
                    >
                        <span style={{ color: mutedColor, fontSize: 15 }}>
                            Senior Full Stack Engineer
                        </span>
                        <span style={{ color: mutedColor, fontSize: 15 }}>
                            my.zanabili.dev
                        </span>
                    </div>
                </div>
            </div>
        ),
        {
            width: 1200,
            height: 630,
        }
    );
}
