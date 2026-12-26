import './TriageResult.css';

export default function TriageResult({ result, children }) {
  const { triage, action } = result;

  return (
    <section className={`tr tr-${triage.urgency}`}>
      <h2 className="tr-title">{action.message}</h2>
      <p>{triage.reason}</p>
      <p className="tr-meta">
        Suggested department: <strong>{triage.department}</strong> | Urgency:{' '}
        <strong>{triage.urgency}</strong>
      </p>
      {action.callNumber && (
        <a href={`tel:${action.callNumber}`} className="tr-call">
          Call {action.callNumber}
        </a>
      )}
      {children}
    </section>
  );
}