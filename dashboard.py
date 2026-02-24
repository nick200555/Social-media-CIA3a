import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import random
from datetime import datetime, timedelta
import os

# ----------------------------------------
# 1) DATASET GENERATION
# ----------------------------------------
def generate_dataset(filename="analytics_data.csv", num_rows=800):
    np.random.seed(42)
    random.seed(42)
    
    end_date = datetime(2025, 3, 31)
    start_date = end_date - timedelta(days=90)
    
    dates = [start_date + timedelta(days=random.randint(0, 90)) for _ in range(num_rows)]
    user_ids = [f"U{random.randint(1000, 9999)}" for _ in range(num_rows)]
    session_ids = [f"S{random.randint(10000, 99999)}" for _ in range(num_rows)]
    sources = ["Organic Search", "Direct", "Social", "Referral", "Paid Search"]
    countries = ["India", "USA", "UK", "Canada", "Australia"]
    devices = ["Mobile", "Desktop", "Tablet"]
    pages = ["/home", "/product", "/blog", "/checkout"]
    
    data = {
        "date": [d.strftime("%Y-%m-%d") for d in dates],
        "user_id": user_ids,
        "session_id": session_ids,
        "source_medium": [random.choice(sources) for _ in range(num_rows)],
        "country": [random.choice(countries) for _ in range(num_rows)],
        "device_category": [random.choice(devices) for _ in range(num_rows)],
        "page_path": [random.choice(pages) for _ in range(num_rows)],
        "is_new_user": [random.choice([0, 1]) for _ in range(num_rows)],
        "conversions": [random.choices([0, 1], weights=[0.8, 0.2])[0] for _ in range(num_rows)],
        "engagement_time": [random.randint(30, 600) for _ in range(num_rows)]
    }
    
    df = pd.DataFrame(data)
    df = df.sort_values(by="date").reset_index(drop=True)
    df.to_csv(filename, index=False)
    print(f"Dataset generated and saved as '{filename}' with {len(df)} rows.")

# ----------------------------------------
# 2) DASHBOARD SCRIPT
# ----------------------------------------

# A) FILTER CONTROLS
start_date = "2025-01-01"
end_date = "2025-03-31"
traffic_source = None   # Optional filter (example: "Organic Search")

def load_and_filter_data(filename="analytics_data.csv"):
    if not os.path.exists(filename):
        generate_dataset(filename)
        
    df = pd.read_csv(filename)
    df['date'] = pd.to_datetime(df['date'])
    
    # Apply filters
    mask = (df['date'] >= pd.to_datetime(start_date)) & (df['date'] <= pd.to_datetime(end_date))
    if traffic_source:
        mask &= (df['source_medium'] == traffic_source)
        
    filtered_df = df[mask].copy()
    return filtered_df

# B) OVERVIEW SECTION
def print_overview(df):
    print("\n" + "-"*40)
    print("OVERVIEW SECTION (KPIs)")
    print("-" * 40)
    
    total_users = df['user_id'].nunique()
    total_sessions = df['session_id'].nunique()
    total_conversions = df['conversions'].sum()
    
    engaged_sessions = df[df['engagement_time'] > 200]['session_id'].nunique()
    engagement_rate = (engaged_sessions / total_sessions) * 100 if total_sessions > 0 else 0
    conversion_rate = (total_conversions / total_sessions) * 100 if total_sessions > 0 else 0
    
    print(f"- Total Users: {total_users}")
    print(f"- Total Sessions: {total_sessions}")
    print(f"- Total Conversions: {total_conversions}")
    print(f"- Engagement Rate (%): {engagement_rate:.2f}%")
    print(f"- Conversion Rate (%): {conversion_rate:.2f}%")
    
    return total_users, total_sessions, total_conversions, engagement_rate, conversion_rate

# C) TRAFFIC ANALYSIS
def analyze_traffic(df):
    print("\nGenerating Traffic Analysis Charts...")
    plt.figure(figsize=(15, 5))
    
    # 1. Users by Source/Medium (Bar Chart)
    plt.subplot(1, 3, 1)
    source_counts = df.groupby('source_medium')['user_id'].nunique().sort_values(ascending=False)
    sns.barplot(x=source_counts.values, y=source_counts.index, hue=source_counts.index, legend=False, palette="viridis")
    plt.title("Users by Source/Medium")
    plt.xlabel("Unique Users")
    
    # 2. New vs Returning Users (Pie Chart)
    plt.subplot(1, 3, 2)
    user_types = df.groupby('user_id')['is_new_user'].max().value_counts()
    user_types.index = ['Returning', 'New'] if 0 in user_types.index else ['New', 'Returning']
    plt.pie(user_types, labels=user_types.index, autopct='%1.1f%%', colors=['#ff9999','#66b3ff'])
    plt.title("New vs Returning Users")
    
    # 3. Top Countries (Bar Chart)
    plt.subplot(1, 3, 3)
    country_counts = df.groupby('country')['user_id'].nunique().sort_values(ascending=False)
    sns.barplot(x=country_counts.values, y=country_counts.index, hue=country_counts.index, legend=False, palette="magma")
    plt.title("Top Countries")
    plt.xlabel("Unique Users")
    
    plt.tight_layout()
    plt.savefig("traffic_analysis.png")
    plt.close()
    print("- Saved 'traffic_analysis.png'")

# D) BEHAVIOUR ANALYSIS
def analyze_behaviour(df):
    print("Generating Behaviour Analysis Charts...")
    plt.figure(figsize=(15, 5))
    
    # 1. Top Pages (Bar Chart)
    plt.subplot(1, 3, 1)
    page_views = df['page_path'].value_counts()
    sns.barplot(x=page_views.values, y=page_views.index, hue=page_views.index, legend=False, palette="crest")
    plt.title("Top Pages")
    plt.xlabel("Views")
    
    # 2. Device Category Performance (Bar Chart)
    plt.subplot(1, 3, 2)
    device_counts = df['device_category'].value_counts()
    sns.barplot(x=device_counts.index, y=device_counts.values, hue=device_counts.index, legend=False, palette="mako")
    plt.title("Device Category Performance")
    plt.ylabel("Sessions")
    
    # 3. Average Engagement Time by Page
    plt.subplot(1, 3, 3)
    avg_engagement = df.groupby('page_path')['engagement_time'].mean().sort_values(ascending=False)
    sns.barplot(x=avg_engagement.values, y=avg_engagement.index, hue=avg_engagement.index, legend=False, palette="rocket")
    plt.title("Average Engagement Time by Page")
    plt.xlabel("Seconds")
    
    plt.tight_layout()
    plt.savefig("behaviour_analysis.png")
    plt.close()
    print("- Saved 'behaviour_analysis.png'")

# E) CONVERSION ANALYSIS
def analyze_conversions(df):
    print("Generating Conversion Analysis Charts...")
    plt.figure(figsize=(12, 5))
    
    # 1. Conversions by Channel (Bar Chart)
    plt.subplot(1, 2, 1)
    conv_by_channel = df.groupby('source_medium')['conversions'].sum().sort_values(ascending=False)
    sns.barplot(x=conv_by_channel.values, y=conv_by_channel.index, hue=conv_by_channel.index, legend=False, palette="cubehelix")
    plt.title("Conversions by Channel")
    plt.xlabel("Total Conversions")
    
    # 2. Daily Conversion Rate Trend (Line Chart)
    plt.subplot(1, 2, 2)
    daily_stats = df.groupby('date').agg({'conversions':'sum', 'session_id':'count'})
    daily_stats['conversion_rate'] = (daily_stats['conversions'] / daily_stats['session_id']) * 100
    sns.lineplot(data=daily_stats, x=daily_stats.index, y='conversion_rate', marker='o', color='b')
    plt.title("Daily Conversion Rate Trend")
    plt.ylabel("Conversion Rate (%)")
    plt.xticks(rotation=45)
    
    plt.tight_layout()
    plt.savefig("conversion_analysis.png")
    plt.close()
    print("- Saved 'conversion_analysis.png'")

# ----------------------------------------
# 3) INSIGHT REPORT
# ----------------------------------------
def generate_insight_report(df, kpis):
    total_users, total_sessions, total_conversions, engagement_rate, conversion_rate = kpis
    
    top_source = df.groupby('source_medium')['conversions'].sum().idxmax()
    top_country = df.groupby('country')['user_id'].nunique().idxmax()
    top_page = df['page_path'].value_counts().idxmax()
    top_device = df['device_category'].value_counts().idxmax()
    
    report_content = f"""SOCIAL MEDIA & WEB ANALYTICS DASHBOARD - INSIGHT REPORT
=======================================================
Date Range: {start_date} to {end_date}
Traffic Source Filter: {traffic_source if traffic_source else 'All'}

OVERVIEW INSIGHTS
-----------------
- The platform saw {total_users} unique users generating {total_sessions} total sessions.
- Overall conversion rate stands at {conversion_rate:.2f}%, with {total_conversions} total conversions recorded.
- Engagement rate is {engagement_rate:.2f}%, indicating healthy interaction levels from users.

TRAFFIC INSIGHTS
----------------
- The top-performing traffic source for conversions was '{top_source}'.
- Most of the user base originates from {top_country}.
- There is a balanced mix of new vs returning users, though specific campaigns should target increasing retention.

BEHAVIOUR INSIGHTS
------------------
- The most visited page is '{top_page}', which naturally draws the highest traffic volume.
- Users primarily access the site via {top_device} devices, highlighting the need to optimize for this platform.
- Average engagement time varies by page, with product/checkout pages generally demanding more focus.

CONVERSION INSIGHTS
-------------------
- Channel effectiveness varies, with '{top_source}' driving the most significant volume of conversions.
- The daily conversion rate fluctuates, indicating potential impacts from external factors (e.g., weekends vs weekdays or specific campaigns).

5 BUSINESS RECOMMENDATIONS
--------------------------
1. Allocate more marketing budget to '{top_source}' as it yields the highest number of conversions.
2. Since {top_device} is the dominant device category, ensure all pages (especially '{top_page}') are fully optimized for this experience.
3. Launch localized campaigns targeting users in {top_country} to capitalize on the strong existing user base.
4. Improve the content or layout on pages with the lowest average engagement time to keep users interested longer.
5. Analyze the specific dates with peak conversion rates to replicate the success of any campaigns or events that occurred on those days.
"""
    
    with open("Insight_Report.txt", "w") as f:
        f.write(report_content)
    print("\nInsight Report generated and saved as 'Insight_Report.txt'.")

def main():
    # 1) Dataset Generation
    generate_dataset()
    
    # Load and filter
    df = load_and_filter_data()
    
    if df.empty:
        print("No data available for the selected filters.")
        return
        
    # 2) Dashboard Output
    kpis = print_overview(df)
    analyze_traffic(df)
    analyze_behaviour(df)
    analyze_conversions(df)
    
    # 3) Insight Report
    generate_insight_report(df, kpis)
    
    print("\nDashboard execution complete!")

if __name__ == "__main__":
    main()
