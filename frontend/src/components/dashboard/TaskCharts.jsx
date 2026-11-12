import React from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';

export default function TaskCharts({
  statusDistribution = [],
  priorityDistribution = [],
  completionPercentage = 0,
}) {
  const statusColors = {
    'To Do': '#94a3b8',
    'In Progress': '#3b82f6',
    'Done': '#10b981',
  };

  const priorityColors = {
    'Low': '#10b981',
    'Medium': '#f59e0b',
    'High': '#ef4444',
  };

  const totalStatusTasks = statusDistribution.reduce((acc, curr) => acc + curr.value, 0);
  const totalPriorityTasks = priorityDistribution.reduce((acc, curr) => acc + curr.value, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      {/* Status Distribution */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-sm font-bold text-slate-800">Task Distribution by Status</h3>
            <span className="text-xs font-semibold text-slate-400">{completionPercentage}% Completed</span>
          </div>
          <p className="text-xs text-slate-400 mb-4">Breakdown of current task lifecycle</p>
        </div>

        {totalStatusTasks > 0 ? (
          <div className="h-56 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {statusDistribution.map((entry) => (
                    <Cell
                      key={`status-cell-${entry.name}`}
                      fill={statusColors[entry.name] || '#6366f1'}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [`${value} tasks`, name]}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderRadius: '8px',
                    borderColor: '#e2e8f0',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-56 flex items-center justify-center text-xs text-slate-400 italic">
            No tasks available to chart
          </div>
        )}

        {/* Legend */}
        <div className="flex items-center justify-center gap-6 pt-3 border-t border-slate-100 text-xs">
          {statusDistribution.map((item) => (
            <div key={item.name} className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: statusColors[item.name] || '#6366f1' }}
              />
              <span className="text-slate-600 font-medium">{item.name}:</span>
              <span className="font-bold text-slate-800">{item.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Priority Distribution */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-800 mb-1">Task Priority Distribution</h3>
          <p className="text-xs text-slate-400 mb-4">Volume grouped by urgency level</p>
        </div>

        {totalPriorityTasks > 0 ? (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={priorityDistribution}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  axisLine={{ stroke: '#e2e8f0' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#64748b', fontSize: 12 }}
                  axisLine={{ stroke: '#e2e8f0' }}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => [`${value} tasks`, 'Count']}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderRadius: '8px',
                    borderColor: '#e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {priorityDistribution.map((entry) => (
                    <Cell
                      key={`prio-cell-${entry.name}`}
                      fill={priorityColors[entry.name] || '#6366f1'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-56 flex items-center justify-center text-xs text-slate-400 italic">
            No priority data available
          </div>
        )}

        {/* Legend */}
        <div className="flex items-center justify-center gap-6 pt-3 border-t border-slate-100 text-xs">
          {priorityDistribution.map((item) => (
            <div key={item.name} className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: priorityColors[item.name] || '#6366f1' }}
              />
              <span className="text-slate-600 font-medium">{item.name}:</span>
              <span className="font-bold text-slate-800">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
