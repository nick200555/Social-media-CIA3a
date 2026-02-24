import { useAnalytics } from "@/hooks/use-analytics";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    LineChart,
    Line,
    Legend,
} from "recharts";
import {
    FiUsers,
    FiActivity,
    FiTrendingUp,
    FiTarget,
    FiZap,
    FiGlobe,
    FiMonitor,
    FiBarChart2,
    FiFileText,
} from "react-icons/fi";

const COLORS = [
    "hsl(217, 91%, 60%)",
    "hsl(160, 84%, 39%)",
    "hsl(43, 96%, 56%)",
    "hsl(280, 67%, 60%)",
    "hsl(0, 72%, 56%)",
];

const PIE_COLORS = ["hsl(217, 91%, 60%)", "hsl(160, 84%, 39%)"];

function KPICard({
    title,
    value,
    suffix,
    icon: Icon,
    delay,
}: {
    title: string;
    value: string | number;
    suffix?: string;
    icon: React.ComponentType<{ className?: string }>;
    delay: number;
}) {
    return (
        <Card
            className="animate-fade-in-up overflow-hidden relative group"
            style={{ animationDelay: `${delay}ms` }}
        >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        {title}
                    </span>
                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Icon className="h-4 w-4 text-primary" />
                    </div>
                </div>
                <div className="text-2xl font-bold tracking-tight">
                    {typeof value === "number" ? value.toLocaleString() : value}
                    {suffix && (
                        <span className="text-lg font-semibold text-muted-foreground ml-0.5">
                            {suffix}
                        </span>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}

function SectionHeader({
    icon: Icon,
    title,
}: {
    icon: React.ComponentType<{ className?: string }>;
    title: string;
}) {
    return (
        <div className="flex items-center gap-2.5 mb-4 mt-8">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Icon className="h-4 w-4 text-primary" />
            </div>
            <h2 className="text-lg font-semibold tracking-tight text-white">{title}</h2>
        </div>
    );
}

function ChartCard({
    title,
    children,
    delay,
    className = "",
}: {
    title: string;
    children: React.ReactNode;
    delay: number;
    className?: string;
}) {
    return (
        <Card
            className={`animate-fade-in-up ${className}`}
            style={{ animationDelay: `${delay}ms` }}
        >
            <CardHeader className="pb-2 pt-4 px-5">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                    {title}
                </CardTitle>
            </CardHeader>
            <CardContent className="px-5 pb-4">{children}</CardContent>
        </Card>
    );
}

function CustomTooltip({
    active,
    payload,
    label,
}: {
    active?: boolean;
    payload?: Array<{ value: number; name: string; color: string }>;
    label?: string;
}) {
    if (!active || !payload?.length) return null;
    return (
        <div className="rounded-lg border bg-card px-3 py-2 shadow-lg">
            <p className="text-xs font-medium text-muted-foreground mb-1">{label}</p>
            {payload.map((p, i) => (
                <p key={i} className="text-sm font-semibold" style={{ color: p.color }}>
                    {p.name}: {p.value.toLocaleString()}
                    {p.name === "rate" ? "%" : ""}
                </p>
            ))}
        </div>
    );
}

function LoadingSkeleton() {
    return (
        <div className="min-h-screen bg-background p-6">
            <div className="max-w-7xl mx-auto">
                <div className="h-8 w-80 animate-shimmer rounded-lg mb-2" />
                <div className="h-4 w-48 animate-shimmer rounded mb-8" />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="h-24 animate-shimmer rounded-xl" />
                    ))}
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {[...Array(3)].map((_, i) => (
                        <div key={i} className="h-72 animate-shimmer rounded-xl" />
                    ))}
                </div>
            </div>
        </div>
    );
}

export default function Home() {
    const { data, isLoading, error } = useAnalytics();

    if (isLoading) return <LoadingSkeleton />;
    if (error || !data) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <Card className="p-8 text-center">
                    <p className="text-destructive font-medium">
                        Failed to load analytics data
                    </p>
                </Card>
            </div>
        );
    }

    const { kpis, charts } = data;

    return (
        <div className="min-h-screen bg-background dark">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                {/* Header */}
                <div className="mb-8 animate-fade-in-up">
                    <div className="flex items-center gap-3 mb-1">
                        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg">
                            <FiBarChart2 className="h-5 w-5 text-primary-foreground" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-white">
                                Social Media & Web Analytics
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Jan 1, 2025 – Mar 31, 2025 · All Traffic Sources
                            </p>
                        </div>
                    </div>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-2">
                    <KPICard
                        title="Total Users"
                        value={kpis.totalUsers}
                        icon={FiUsers}
                        delay={50}
                    />
                    <KPICard
                        title="Sessions"
                        value={kpis.totalSessions}
                        icon={FiActivity}
                        delay={100}
                    />
                    <KPICard
                        title="Conversions"
                        value={kpis.totalConversions}
                        icon={FiTarget}
                        delay={150}
                    />
                    <KPICard
                        title="Engagement Rate"
                        value={kpis.engagementRate}
                        suffix="%"
                        icon={FiZap}
                        delay={200}
                    />
                    <KPICard
                        title="Conversion Rate"
                        value={kpis.conversionRate}
                        suffix="%"
                        icon={FiTrendingUp}
                        delay={250}
                    />
                </div>

                {/* Traffic Analysis */}
                <SectionHeader icon={FiGlobe} title="Traffic Analysis" />
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <ChartCard title="Users by Source / Medium" delay={300}>
                        <ResponsiveContainer width="100%" height={240}>
                            <BarChart
                                data={charts.usersBySource}
                                layout="vertical"
                                margin={{ left: 10, right: 10 }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="hsl(217, 30%, 16%)"
                                    horizontal={false}
                                />
                                <XAxis type="number" tick={{ fontSize: 11, fill: "hsl(215, 15%, 55%)" }} />
                                <YAxis
                                    type="category"
                                    dataKey="name"
                                    width={95}
                                    tick={{ fontSize: 11, fill: "hsl(215, 15%, 55%)" }}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar dataKey="value" name="Users" radius={[0, 4, 4, 0]}>
                                    {charts.usersBySource.map((_, i) => (
                                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartCard>

                    <ChartCard title="New vs Returning Users" delay={350}>
                        <ResponsiveContainer width="100%" height={240}>
                            <PieChart>
                                <Pie
                                    data={charts.newVsReturning}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={55}
                                    outerRadius={85}
                                    dataKey="value"
                                    paddingAngle={4}
                                    stroke="none"
                                >
                                    {charts.newVsReturning.map((_, i) => (
                                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                                <Legend
                                    verticalAlign="bottom"
                                    iconType="circle"
                                    wrapperStyle={{ fontSize: 12 }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </ChartCard>

                    <ChartCard title="Top Countries" delay={400}>
                        <ResponsiveContainer width="100%" height={240}>
                            <BarChart
                                data={charts.topCountries}
                                layout="vertical"
                                margin={{ left: 10, right: 10 }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="hsl(217, 30%, 16%)"
                                    horizontal={false}
                                />
                                <XAxis type="number" tick={{ fontSize: 11, fill: "hsl(215, 15%, 55%)" }} />
                                <YAxis
                                    type="category"
                                    dataKey="name"
                                    width={70}
                                    tick={{ fontSize: 11, fill: "hsl(215, 15%, 55%)" }}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar dataKey="value" name="Users" radius={[0, 4, 4, 0]}>
                                    {charts.topCountries.map((_, i) => (
                                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartCard>
                </div>

                {/* Behaviour Analysis */}
                <SectionHeader icon={FiMonitor} title="Behaviour Analysis" />
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <ChartCard title="Top Pages" delay={450}>
                        <ResponsiveContainer width="100%" height={240}>
                            <BarChart
                                data={charts.topPages}
                                layout="vertical"
                                margin={{ left: 10, right: 10 }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="hsl(217, 30%, 16%)"
                                    horizontal={false}
                                />
                                <XAxis type="number" tick={{ fontSize: 11, fill: "hsl(215, 15%, 55%)" }} />
                                <YAxis
                                    type="category"
                                    dataKey="name"
                                    width={70}
                                    tick={{ fontSize: 11, fill: "hsl(215, 15%, 55%)" }}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar dataKey="value" name="Views" radius={[0, 4, 4, 0]}>
                                    {charts.topPages.map((_, i) => (
                                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartCard>

                    <ChartCard title="Device Category" delay={500}>
                        <ResponsiveContainer width="100%" height={240}>
                            <BarChart data={charts.deviceCategory} margin={{ left: -10, right: 10 }}>
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="hsl(217, 30%, 16%)"
                                    vertical={false}
                                />
                                <XAxis
                                    dataKey="name"
                                    tick={{ fontSize: 11, fill: "hsl(215, 15%, 55%)" }}
                                />
                                <YAxis tick={{ fontSize: 11, fill: "hsl(215, 15%, 55%)" }} />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar dataKey="value" name="Sessions" radius={[4, 4, 0, 0]}>
                                    {charts.deviceCategory.map((_, i) => (
                                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartCard>

                    <ChartCard title="Avg Engagement Time by Page" delay={550}>
                        <ResponsiveContainer width="100%" height={240}>
                            <BarChart
                                data={charts.avgEngagementByPage}
                                layout="vertical"
                                margin={{ left: 10, right: 10 }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="hsl(217, 30%, 16%)"
                                    horizontal={false}
                                />
                                <XAxis
                                    type="number"
                                    tick={{ fontSize: 11, fill: "hsl(215, 15%, 55%)" }}
                                    unit="s"
                                />
                                <YAxis
                                    type="category"
                                    dataKey="name"
                                    width={70}
                                    tick={{ fontSize: 11, fill: "hsl(215, 15%, 55%)" }}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar dataKey="value" name="Seconds" radius={[0, 4, 4, 0]}>
                                    {charts.avgEngagementByPage.map((_, i) => (
                                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartCard>
                </div>

                {/* Conversion Analysis */}
                <SectionHeader icon={FiTarget} title="Conversion Analysis" />
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <ChartCard title="Conversions by Channel" delay={600}>
                        <ResponsiveContainer width="100%" height={260}>
                            <BarChart
                                data={charts.conversionsByChannel}
                                layout="vertical"
                                margin={{ left: 10, right: 10 }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="hsl(217, 30%, 16%)"
                                    horizontal={false}
                                />
                                <XAxis type="number" tick={{ fontSize: 11, fill: "hsl(215, 15%, 55%)" }} />
                                <YAxis
                                    type="category"
                                    dataKey="name"
                                    width={95}
                                    tick={{ fontSize: 11, fill: "hsl(215, 15%, 55%)" }}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar dataKey="value" name="Conversions" radius={[0, 4, 4, 0]}>
                                    {charts.conversionsByChannel.map((_, i) => (
                                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartCard>

                    <ChartCard title="Daily Conversion Rate Trend" delay={650}>
                        <ResponsiveContainer width="100%" height={260}>
                            <LineChart
                                data={charts.dailyConversionRate}
                                margin={{ left: -5, right: 10, top: 5 }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="hsl(217, 30%, 16%)"
                                />
                                <XAxis
                                    dataKey="date"
                                    tick={{ fontSize: 10, fill: "hsl(215, 15%, 55%)" }}
                                    tickFormatter={(d: string) => {
                                        const parts = d.split("-");
                                        return `${parts[1]}/${parts[2]}`;
                                    }}
                                    interval={6}
                                />
                                <YAxis
                                    tick={{ fontSize: 11, fill: "hsl(215, 15%, 55%)" }}
                                    unit="%"
                                />
                                <Tooltip
                                    content={<CustomTooltip />}
                                    labelFormatter={(d: string) => {
                                        const date = new Date(d);
                                        return date.toLocaleDateString("en-US", {
                                            month: "short",
                                            day: "numeric",
                                            year: "numeric",
                                        });
                                    }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="rate"
                                    name="rate"
                                    stroke="hsl(217, 91%, 60%)"
                                    strokeWidth={2}
                                    dot={false}
                                    activeDot={{
                                        r: 4,
                                        fill: "hsl(217, 91%, 60%)",
                                        stroke: "hsl(222, 47%, 6%)",
                                        strokeWidth: 2,
                                    }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </ChartCard>
                </div>

                {/* Insight Report */}
                <SectionHeader icon={FiFileText} title="Insight Report" />
                <Card
                    className="animate-fade-in-up mb-8"
                    style={{ animationDelay: "700ms" }}
                >
                    <CardContent className="p-5 space-y-5">
                        <InsightSection
                            title="Overview Insights"
                            items={[
                                `The platform saw ${kpis.totalUsers.toLocaleString()} unique users generating ${kpis.totalSessions.toLocaleString()} total sessions.`,
                                `Overall conversion rate stands at ${kpis.conversionRate}%, with ${kpis.totalConversions} total conversions recorded.`,
                                `Engagement rate is ${kpis.engagementRate}%, indicating healthy interaction levels from users.`,
                            ]}
                        />
                        <InsightSection
                            title="Traffic Insights"
                            items={[
                                `The top-performing traffic source for conversions is "${charts.conversionsByChannel[0]?.name}".`,
                                `Most of the user base originates from ${charts.topCountries[0]?.name}.`,
                                "There is a balanced mix of new vs returning users, though specific campaigns should target increasing retention.",
                            ]}
                        />
                        <InsightSection
                            title="Behaviour Insights"
                            items={[
                                `The most visited page is "${charts.topPages[0]?.name}", drawing the highest traffic volume.`,
                                `Users primarily access the site via ${charts.deviceCategory[0]?.name} devices.`,
                                "Average engagement time varies by page, with product/checkout pages demanding more focus.",
                            ]}
                        />
                        <InsightSection
                            title="Recommendations"
                            items={[
                                `Allocate more marketing budget to "${charts.conversionsByChannel[0]?.name}" as it yields the most conversions.`,
                                `Since ${charts.deviceCategory[0]?.name} is the dominant device, ensure all pages are optimized for this experience.`,
                                `Launch localized campaigns targeting users in ${charts.topCountries[0]?.name} to capitalize on the strong existing base.`,
                                "Improve content on pages with lowest engagement time to keep users interested longer.",
                                "Analyze peak conversion dates to replicate successful campaigns or events.",
                            ]}
                        />
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

function InsightSection({
    title,
    items,
}: {
    title: string;
    items: string[];
}) {
    return (
        <div>
            <h3 className="text-sm font-semibold text-foreground mb-2">{title}</h3>
            <ul className="space-y-1.5">
                {items.map((item, i) => (
                    <li
                        key={i}
                        className="text-sm text-muted-foreground flex items-start gap-2"
                    >
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                        {item}
                    </li>
                ))}
            </ul>
        </div>
    );
}
