import { ChartNoAxesColumnIncreasing } from "lucide-react";

function DashboardChart({ stats = null }) {

    const chartData = [
        {
            name: "Businesses",
            value: stats?.activeBusinesses ?? null,
            color: "#83b83d",
        },
        {
            name: "Problems",
            value: stats?.activeProblems ?? null,
            color: "#171717",
        },
        {
            name: "Blogs",
            value: stats?.publishedBlogs ?? null,
            color: "#b7ff55",
        },
    ];

    const maxValue = Math.max(
        ...chartData.map((item) => item.value ?? 0),
        1
    );

    return (
        <section className="dashboard-chart-panel">

            {/* CHART HEADER */}

            <div className="dashboard-panel-header">

                <div>
                    <h2>Platform Overview</h2>
                    <p>Active content across your platform.</p>
                </div>

                <div className="dashboard-panel-icon">
                    <ChartNoAxesColumnIncreasing size={21} />
                </div>

            </div>

            {/* CHART AREA */}

            <div className="dashboard-chart-area">

                <div
                    className="dashboard-chart-grid"
                    aria-hidden="true"
                >
                    <span />
                    <span />
                    <span />
                    <span />
                    <span />
                </div>

                {chartData.map((item) => (

                    <div
                        className="dashboard-chart-column"
                        key={item.name}
                    >

                        <div className="dashboard-chart-bar-area">

                            <div
                                className="dashboard-chart-bar"
                                style={{
                                    height: `${
                                        ((item.value ?? 0) / maxValue) * 85
                                    }%`,
                                    backgroundColor: item.color,
                                }}
                            >

                                <span className="dashboard-chart-value">
                                    {item.value ?? "—"}
                                </span>

                            </div>

                        </div>

                        <span className="dashboard-chart-label">
                            {item.name}
                        </span>

                    </div>

                ))}

            </div>

            {/* CHART LEGEND */}

            <div className="dashboard-chart-legend">

                {chartData.map((item) => (

                    <div
                        className="dashboard-legend-item"
                        key={item.name}
                    >

                        <span
                            style={{
                                backgroundColor: item.color,
                            }}
                        />

                        {item.name}

                    </div>

                ))}

            </div>

            {!stats && (
                <p className="dashboard-data-note">
                    Database statistics are not loaded yet.
                </p>
            )}

        </section>
    );
}

export default DashboardChart;