type Metric = {
  label: string;
  value: string;
  detail: string;
};

type MetricStripProps = {
  metrics: Metric[];
};

export default function MetricStrip({ metrics }: MetricStripProps) {
  return (
    <section className="metric-strip" aria-label="Project metrics">
      {metrics.map((metric) => (
        <div className="metric-item" key={metric.label}>
          <span>{metric.label}</span>
          <strong>{metric.value}</strong>
          <small>{metric.detail}</small>
        </div>
      ))}
    </section>
  );
}
