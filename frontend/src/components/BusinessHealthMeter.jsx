export default function BusinessHealthMeter({ score }) {
  const getColor = (score) => {
    if (score >= 80) return '#10B981'; // Green
    if (score >= 60) return '#F59E0B'; // Yellow
    if (score >= 40) return '#F97316'; // Orange
    return '#DC2626'; // Red
  };

  const getLabel = (score) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Attention';
  };

  const color = getColor(score);
  const label = getLabel(score);
  const percentage = Math.min(100, Math.max(0, score));
  
  // Calculate the arc
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white text-center">
        Business Health Meter
      </h3>
      
      <div className="relative flex items-center justify-center">
        <svg width="200" height="200" className="transform -rotate-90">
          {/* Background circle */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            stroke="#E5E7EB"
            strokeWidth="12"
            fill="none"
            className="dark:stroke-gray-700"
          />
          {/* Progress circle */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            stroke={color}
            strokeWidth="12"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        
        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-5xl font-bold" style={{ color }}>
            {Math.round(percentage)}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            out of 100
          </div>
        </div>
      </div>

      <div className="mt-6 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full" style={{ backgroundColor: `${color}20` }}>
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }}></div>
          <span className="font-semibold" style={{ color }}>
            {label}
          </span>
        </div>
      </div>

      <div className="mt-6 space-y-2 text-sm">
        <div className="flex justify-between items-center">
          <span className="text-gray-600 dark:text-gray-400">Performance:</span>
          <div className="flex gap-1">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className={`w-8 h-2 rounded-full ${
                  i < Math.floor(percentage / 20) ? 'bg-current' : 'bg-gray-200 dark:bg-gray-700'
                }`}
                style={i < Math.floor(percentage / 20) ? { color } : {}}
              />
            ))}
          </div>
        </div>
        <p className="text-gray-600 dark:text-gray-400 text-xs mt-4">
          {score >= 80 && "Your business metrics are performing excellently. Keep up the great work!"}
          {score >= 60 && score < 80 && "Good performance overall. Look for opportunities to optimize."}
          {score >= 40 && score < 60 && "Fair performance. Review alerts and insights for improvement areas."}
          {score < 40 && "Attention needed. Please review critical alerts and take action."}
        </p>
      </div>
    </div>
  );
}
