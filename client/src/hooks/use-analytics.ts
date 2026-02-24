import { useQuery } from "@tanstack/react-query";

export interface AnalyticsRow {
    date: string;
    user_id: string;
    session_id: string;
    source_medium: string;
    country: string;
    device_category: string;
    page_path: string;
    is_new_user: number;
    conversions: number;
    engagement_time: number;
}

export interface KPIs {
    totalUsers: number;
    totalSessions: number;
    totalConversions: number;
    engagementRate: number;
    conversionRate: number;
}

export interface ChartData {
    usersBySource: { name: string; value: number }[];
    newVsReturning: { name: string; value: number }[];
    topCountries: { name: string; value: number }[];
    topPages: { name: string; value: number }[];
    deviceCategory: { name: string; value: number }[];
    avgEngagementByPage: { name: string; value: number }[];
    conversionsByChannel: { name: string; value: number }[];
    dailyConversionRate: { date: string; rate: number }[];
}

function computeKPIs(data: AnalyticsRow[]): KPIs {
    const uniqueUsers = new Set(data.map((r) => r.user_id)).size;
    const uniqueSessions = new Set(data.map((r) => r.session_id)).size;
    const totalConversions = data.reduce((sum, r) => sum + r.conversions, 0);

    // Engaged sessions: sessions with engagement_time > 200
    const engagedSessions = new Set(
        data.filter((r) => r.engagement_time > 200).map((r) => r.session_id)
    ).size;
    const engagementRate =
        uniqueSessions > 0 ? (engagedSessions / uniqueSessions) * 100 : 0;
    const conversionRate =
        uniqueSessions > 0 ? (totalConversions / uniqueSessions) * 100 : 0;

    return {
        totalUsers: uniqueUsers,
        totalSessions: uniqueSessions,
        totalConversions,
        engagementRate: Math.round(engagementRate * 100) / 100,
        conversionRate: Math.round(conversionRate * 100) / 100,
    };
}

function computeChartData(data: AnalyticsRow[]): ChartData {
    // Users by Source/Medium
    const sourceMap = new Map<string, Set<string>>();
    data.forEach((r) => {
        if (!sourceMap.has(r.source_medium))
            sourceMap.set(r.source_medium, new Set());
        sourceMap.get(r.source_medium)!.add(r.user_id);
    });
    const usersBySource = Array.from(sourceMap.entries())
        .map(([name, users]) => ({ name, value: users.size }))
        .sort((a, b) => b.value - a.value);

    // New vs Returning
    const userNewMap = new Map<string, number>();
    data.forEach((r) => {
        const current = userNewMap.get(r.user_id) || 0;
        userNewMap.set(r.user_id, Math.max(current, r.is_new_user));
    });
    let newUsers = 0;
    let returningUsers = 0;
    userNewMap.forEach((val) => {
        if (val === 1) newUsers++;
        else returningUsers++;
    });
    const newVsReturning = [
        { name: "New", value: newUsers },
        { name: "Returning", value: returningUsers },
    ];

    // Top Countries
    const countryMap = new Map<string, Set<string>>();
    data.forEach((r) => {
        if (!countryMap.has(r.country)) countryMap.set(r.country, new Set());
        countryMap.get(r.country)!.add(r.user_id);
    });
    const topCountries = Array.from(countryMap.entries())
        .map(([name, users]) => ({ name, value: users.size }))
        .sort((a, b) => b.value - a.value);

    // Top Pages
    const pageMap = new Map<string, number>();
    data.forEach((r) => {
        pageMap.set(r.page_path, (pageMap.get(r.page_path) || 0) + 1);
    });
    const topPages = Array.from(pageMap.entries())
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);

    // Device Category
    const deviceMap = new Map<string, number>();
    data.forEach((r) => {
        deviceMap.set(r.device_category, (deviceMap.get(r.device_category) || 0) + 1);
    });
    const deviceCategory = Array.from(deviceMap.entries())
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);

    // Avg Engagement Time by Page
    const engagementMap = new Map<string, { sum: number; count: number }>();
    data.forEach((r) => {
        const entry = engagementMap.get(r.page_path) || { sum: 0, count: 0 };
        entry.sum += r.engagement_time;
        entry.count++;
        engagementMap.set(r.page_path, entry);
    });
    const avgEngagementByPage = Array.from(engagementMap.entries())
        .map(([name, { sum, count }]) => ({
            name,
            value: Math.round(sum / count),
        }))
        .sort((a, b) => b.value - a.value);

    // Conversions by Channel
    const convChannelMap = new Map<string, number>();
    data.forEach((r) => {
        convChannelMap.set(
            r.source_medium,
            (convChannelMap.get(r.source_medium) || 0) + r.conversions
        );
    });
    const conversionsByChannel = Array.from(convChannelMap.entries())
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);

    // Daily Conversion Rate Trend
    const dailyMap = new Map<
        string,
        { conversions: number; sessions: number }
    >();
    data.forEach((r) => {
        const entry = dailyMap.get(r.date) || { conversions: 0, sessions: 0 };
        entry.conversions += r.conversions;
        entry.sessions++;
        dailyMap.set(r.date, entry);
    });
    const dailyConversionRate = Array.from(dailyMap.entries())
        .map(([date, { conversions, sessions }]) => ({
            date,
            rate: Math.round((conversions / sessions) * 100 * 100) / 100,
        }))
        .sort((a, b) => a.date.localeCompare(b.date));

    return {
        usersBySource,
        newVsReturning,
        topCountries,
        topPages,
        deviceCategory,
        avgEngagementByPage,
        conversionsByChannel,
        dailyConversionRate,
    };
}

export function useAnalytics() {
    return useQuery({
        queryKey: ["/api/analytics"],
        queryFn: async () => {
            const res = await fetch("/api/analytics");
            if (!res.ok) throw new Error("Failed to fetch analytics data");
            const data: AnalyticsRow[] = await res.json();
            return {
                raw: data,
                kpis: computeKPIs(data),
                charts: computeChartData(data),
            };
        },
    });
}
