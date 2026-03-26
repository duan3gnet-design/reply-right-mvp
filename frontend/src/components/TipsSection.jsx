import * as s from "./styles";

const TIPS = [
  "Stick to the topic at hand — avoid bringing up past grievances.",
  "Frame requests around your children's needs, not your own frustration.",
  "Wait 30 minutes before sending a message written in anger.",
  "Keep texts and emails short — long messages can escalate conflict.",
];

export default function TipsSection() {
  return (
    <div style={s.tips}>
      <div style={s.tipsTitle}>Tips for better co-parenting communication</div>
      {TIPS.map((tip, i) => (
        <div key={i} style={s.tipRow}>
          <div style={s.tipDot} />
          <span style={s.tipTxt}>{tip}</span>
        </div>
      ))}
    </div>
  );
}
