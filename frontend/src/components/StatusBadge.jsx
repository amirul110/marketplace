import { ORDER_STATUS_LABEL } from '../utils/format.js';

const ICONS = {
  success: 'pi pi-check-circle',
  info: 'pi pi-info-circle',
  warning: 'pi pi-clock',
  danger: 'pi pi-exclamation-triangle',
  neutral: 'pi pi-circle',
};

export default function StatusBadge({ status, label }) {
  const meta = ORDER_STATUS_LABEL[status] || { label: label || status, tone: 'neutral' };
  return (
    <span className={`badge badge-${meta.tone}`}>
      <i className={ICONS[meta.tone]} style={{ fontSize: 12 }} />
      {meta.label}
    </span>
  );
}
