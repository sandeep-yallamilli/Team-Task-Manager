import React from 'react';
import { Clock, User, CheckSquare, PlusCircle, MessageSquare } from 'lucide-react';

const ActivityFeed = ({ activities }) => {
  const getIcon = (action) => {
    if (!action) return <Clock size={16} className="text-slate-600" />;
    if (action.includes('Created')) return <PlusCircle size={16} className="text-primary-600" />;
    if (action.includes('Updated')) return <CheckSquare size={16} className="text-amber-600" />;
    if (action.includes('Comment')) return <MessageSquare size={16} className="text-blue-600" />;
    return <Clock size={16} className="text-slate-600" />;
  };

  return (
    <div className="space-y-6">
      {activities.map((activity, i) => (
        <div key={activity._id || i} className="flex gap-4 relative">
          {i !== activities.length - 1 && (
            <div className="absolute left-4 top-8 bottom-0 w-px bg-slate-100"></div>
          )}
          <div className="size-8 rounded-full bg-white border border-slate-100 flex items-center justify-center shadow-sm z-10">
            {getIcon(activity.action)}
          </div>
          <div className="flex-1 pb-6">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-bold text-slate-900">{activity.user?.name || 'System'}</span>
              <span className="text-[10px] text-slate-400 font-medium">
                {new Date(activity.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <p className="text-sm text-slate-500 leading-tight">
              {activity.details}
            </p>
            {activity.task && (
                <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-1 bg-slate-50 border border-slate-100 rounded-md text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Task: {activity.task.title}
                </div>
            )}
          </div>
        </div>
      ))}

      {activities.length === 0 && (
          <div className="text-center py-10">
              <p className="text-sm text-slate-400">No activity logs found</p>
          </div>
      )}
    </div>
  );
};

export default ActivityFeed;
