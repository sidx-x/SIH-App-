import { TrendingUp, Calendar, Clock, Award } from 'lucide-react';
import { Card } from './ui/card';

export function QuickStats() {
  // Get stats from localStorage
  const getStats = () => {
    const records = JSON.parse(localStorage.getItem('attendance_records') || '[]');
    const today = new Date().toDateString();
    const thisWeek = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toDateString();
    
    const todayRecords = records.filter((r: any) => new Date(r.date).toDateString() === today);
    const weekRecords = records.filter((r: any) => new Date(r.date) >= new Date(thisWeek));
    
    return {
      todayClasses: todayRecords.length,
      weekClasses: weekRecords.length,
      totalClasses: records.length,
      streak: Math.min(7, weekRecords.length) // Simple streak calculation
    };
  };

  const stats = getStats();

  const statItems = [
    {
      label: 'Today',
      value: stats.todayClasses,
      icon: Clock,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      label: 'This Week',
      value: stats.weekClasses,
      icon: Calendar,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      label: 'Total',
      value: stats.totalClasses,
      icon: TrendingUp,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      label: 'Streak',
      value: `${stats.streak}d`,
      icon: Award,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    }
  ];

  return (
    <Card className="p-4 border-0 shadow-md mb-6">
      <h3 className="text-lg mb-4 text-gray-800">Quick Stats</h3>
      <div className="grid grid-cols-2 gap-4">
        {statItems.map((stat, index) => (
          <div key={index} className="text-center">
            <div className={`w-10 h-10 ${stat.bgColor} rounded-xl flex items-center justify-center mx-auto mb-2`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <div className={`text-xl mb-1 ${stat.color}`}>{stat.value}</div>
            <div className="text-sm text-gray-500">{stat.label}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}