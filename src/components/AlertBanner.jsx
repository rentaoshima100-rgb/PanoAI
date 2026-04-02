const ALERT_STYLES = {
  critical: {
    bg: 'bg-red-50',
    border: 'border-red-200',
    text: 'text-red-800',
    icon: '🚨',
  },
  danger: {
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    text: 'text-orange-800',
    icon: '⚠️',
  },
  warning: {
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    text: 'text-amber-800',
    icon: '⚠️',
  },
};

export default function AlertBanner({ alerts }) {
  if (alerts.length === 0) {
    return (
      <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 mb-4">
        <p className="text-sm text-emerald-800 font-medium">
          ✅ No collisions in the next 7 days
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2 mb-4">
      {alerts.map((alert, i) => {
        const style = ALERT_STYLES[alert.type] || ALERT_STYLES.warning;
        return (
          <div
            key={i}
            className={`${style.bg} border ${style.border} rounded-xl px-4 py-3`}
          >
            <p className={`text-sm ${style.text} font-medium`}>
              {style.icon} {alert.type === 'critical' ? 'Critical' : 'Alert'}:{' '}
              {alert.message}
            </p>
          </div>
        );
      })}
    </div>
  );
}
