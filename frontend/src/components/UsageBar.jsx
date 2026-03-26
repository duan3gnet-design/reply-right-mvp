import * as s from "./styles";

/**
 * Props:
 *   used  {number}
 *   limit {number}
 */
export default function UsageBar({ used, limit }) {
  const atLimit = used >= limit;

  return (
    <div style={s.usageRow}>
      <div style={s.usageDots}>
        {Array.from({ length: limit }).map((_, i) => (
          <div key={i} style={s.usageDot(i < used)} />
        ))}
      </div>
      <span style={s.usageLabel}>
        {used}/{limit} rewrites used
        {atLimit && (
          <span style={s.usageWarn}>— delete some history to continue</span>
        )}
      </span>
    </div>
  );
}
