import Card from '@/components/common/Card/Card';
import './StatsCard.css';

const StatsCard = ({ 
  title, 
  value, 
  change, 
  icon, 
  color = 'primary',
  loading = false,
}) => {
  const getColorClass = () => {
    switch (color) {
      case 'success': return '#34d399';
      case 'danger': return '#f87171';
      case 'warning': return '#fbbf24';
      default: return '#667eea';
    }
  };

  if (loading) {
    return (
      <Card className="stats-card">
        <div className="stats-loading">
          <div className="spinner"></div>
          <p>Loading...</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="stats-card">
      <div className="stats-header">
        <h3 className="stats-title">{title}</h3>
        {icon && (
          <div className="stats-icon" style={{ color: getColorClass() }}>
            {icon}
          </div>
        )}
      </div>
      
      <div className="stats-body">
        <div className="stats-value">{value}</div>
        {change !== undefined && (
          <div className={`stats-change ${change >= 0 ? 'positive' : 'negative'}`}>
            {change >= 0 ? '↑' : '↓'} {Math.abs(change)}%
          </div>
        )}
      </div>
    </Card>
  );
};

export default StatsCard;
