import './Card.css';

const Card = ({ 
  children, 
  title,
  className = '', 
  onClick,
  hover = true,
  glass = false, // Changed default to false for cleaner look
}) => {
  return (
    <div 
      className={`card ${glass ? 'glass' : ''} ${hover ? 'card-hover' : ''} ${className}`}
      onClick={onClick}
    >
      {title && <h2 className="text-xl font-bold mb-4 text-slate-800">{title}</h2>}
      {children}
    </div>
  );
};

export default Card;
