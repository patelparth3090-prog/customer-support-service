import React, { useState, useEffect } from 'react';
import { Ticket, User, Department } from '../types';
import { api } from '../services/api';
import { TicketIcon, Users, AlertOctagon, CheckCircle2, CircleDollarSign } from 'lucide-react';

export const AdminAnalytics: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const ticketList = await api.tickets.list();
        setTickets(ticketList);
        
        const userList = await api.users.list();
        setUsers(userList);
      } catch (err) {
        console.error('Error fetching analytics data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <svg className="animate-spin h-8 w-8 text-brand-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        <span className="text-sm text-slate-500 font-medium">Generating analytical reports...</span>
      </div>
    );
  }

  // 1. Calculations for Cards
  const totalTickets = tickets.length;
  const openTickets = tickets.filter(t => t.status === 'open').length;
  const resolvedTickets = tickets.filter(t => t.status === 'resolved').length;
  const closedTickets = tickets.filter(t => t.status === 'closed').length;
  const criticalTickets = tickets.filter(t => t.priority === 'critical').length;
  const totalUsersCount = users.length;

  // 2. Calculations for Department Bar Chart
  const deptCounts: Record<string, number> = {
    'IT Support': 0,
    'Sales': 0,
    'Billing': 0,
    'HR': 0,
    'Operations': 0
  };
  tickets.forEach(t => {
    if (deptCounts[t.department_name] !== undefined) {
      deptCounts[t.department_name]++;
    }
  });

  const maxDeptCount = Math.max(...Object.values(deptCounts), 1);

  // 3. Calculations for Priority Donut Chart
  const priorityCounts = {
    low: tickets.filter(t => t.priority === 'low').length,
    medium: tickets.filter(t => t.priority === 'medium').length,
    high: tickets.filter(t => t.priority === 'high').length,
    critical: tickets.filter(t => t.priority === 'critical').length,
  };

  const priorityColors = {
    low: '#10b981',       // emerald-500
    medium: '#3b82f6',    // blue-500
    high: '#f97316',      // orange-500
    critical: '#ef4444',  // red-500
  };

  // Generate Donut SVG segments
  const generateDonutData = () => {
    const total = totalTickets || 1;
    const values = [
      { label: 'Low', count: priorityCounts.low, color: priorityColors.low },
      { label: 'Medium', count: priorityCounts.medium, color: priorityColors.medium },
      { label: 'High', count: priorityCounts.high, color: priorityColors.high },
      { label: 'Critical', count: priorityCounts.critical, color: priorityColors.critical }
    ];

    let accumulatedPercentage = 0;
    return values.map(val => {
      const percentage = (val.count / total) * 100;
      const startAngle = (accumulatedPercentage * 360) / 100;
      accumulatedPercentage += percentage;
      const endAngle = (accumulatedPercentage * 360) / 100;

      // Convert polar coordinates to Cartesian for SVG path
      const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
        const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
        return {
          x: centerX + radius * Math.cos(angleInRadians),
          y: centerY + radius * Math.sin(angleInRadians)
        };
      };

      const describeArc = (x: number, y: number, radius: number, startAngle: number, endAngle: number) => {
        const start = polarToCartesian(x, y, radius, endAngle);
        const end = polarToCartesian(x, y, radius, startAngle);
        const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
        return [
          'M', start.x, start.y,
          'A', radius, radius, 0, largeArcFlag, 0, end.x, end.y
        ].join(' ');
      };

      return {
        ...val,
        percentage,
        d: percentage > 0 ? describeArc(100, 100, 70, startAngle, endAngle) : ''
      };
    });
  };

  const donutSegments = generateDonutData();

  return (
    <div className="flex flex-col gap-6">
      {/* Top Header */}
      <div className="select-none">
        <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">Analytics Dashboard</h2>
        <p className="text-xs text-slate-500 mt-1">Operational insights, volumes, SLA metrics, and staff allocations.</p>
      </div>

      {/* Grid of Analytics Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 select-none">
        
        {/* Total Tickets */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-apple flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600 shrink-0">
            <TicketIcon className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Total Tickets</span>
            <span className="text-xl font-black text-slate-800 leading-tight">{totalTickets}</span>
          </div>
        </div>

        {/* Open Tickets */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-apple flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <span className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Open</span>
            <span className="text-xl font-black text-slate-800 leading-tight">{openTickets}</span>
          </div>
        </div>

        {/* Resolved */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-apple flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center text-green-600 shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Resolved</span>
            <span className="text-xl font-black text-slate-800 leading-tight">{resolvedTickets}</span>
          </div>
        </div>

        {/* Closed */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-apple flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-600 shrink-0">
            <svg className="w-5 h-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <span className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Closed</span>
            <span className="text-xl font-black text-slate-800 leading-tight">{closedTickets}</span>
          </div>
        </div>

        {/* Critical */}
        <div className="bg-red-50/30 border border-red-100 rounded-2xl p-4 shadow-apple flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-red-600 shrink-0">
            <AlertOctagon className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[11px] font-semibold text-red-600 uppercase tracking-wider">Critical</span>
            <span className="text-xl font-black text-red-600 leading-tight">{criticalTickets}</span>
          </div>
        </div>

        {/* Total Users */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-apple flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600 shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Accounts</span>
            <span className="text-xl font-black text-slate-800 leading-tight">{totalUsersCount}</span>
          </div>
        </div>

      </div>

      {/* Reports charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Department Volumes */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-apple flex flex-col gap-4">
          <div>
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Ticket Distribution by Department</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Summary of volumes routed to specialized queues.</p>
          </div>

          {/* Bar Chart Container */}
          <div className="h-64 flex items-end justify-between px-4 pb-6 pt-2 border-b border-slate-100 select-none">
            {Object.entries(deptCounts).map(([dept, count]) => {
              // Calculate percentage height
              const heightPercent = (count / maxDeptCount) * 100;
              
              return (
                <div key={dept} className="flex flex-col items-center gap-3 w-16 group">
                  {/* Tooltip on hover */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 text-white text-[10px] font-bold px-2 py-1 rounded shadow-md -mb-1 z-10">
                    {count} ticket{count !== 1 ? 's' : ''}
                  </div>
                  
                  {/* Bar */}
                  <div className="w-8 bg-slate-100 rounded-t-lg relative flex flex-col justify-end overflow-hidden" style={{ height: '160px' }}>
                    <div 
                      className="w-full bg-gradient-to-t from-brand-600 to-brand-400 rounded-t-lg transition-all duration-500 ease-out"
                      style={{ height: `${heightPercent}%` }}
                    />
                  </div>

                  {/* Label */}
                  <span className="text-[10px] font-bold text-slate-500 text-center truncate w-full" title={dept}>
                    {dept.split(' ')[0]} {/* first word only */}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium select-none px-2">
            <span>Y-Axis: Relative Ticket Volume</span>
            <span>Total: {totalTickets} tickets</span>
          </div>
        </div>

        {/* Chart 2: Priority breakdown */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-apple flex flex-col gap-4">
          <div>
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Tickets by Urgency (Priority)</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Visual report mapping low to critical incident levels.</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-around gap-6 h-64 select-none">
            {/* SVG Donut Circle */}
            <div className="relative w-44 h-44 flex items-center justify-center shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
                {/* Background track circle */}
                <circle 
                  cx="100" 
                  cy="100" 
                  r="70" 
                  fill="transparent" 
                  stroke="#f1f5f9" 
                  strokeWidth="20"
                />

                {/* Donut Segments */}
                {donutSegments.map((seg, idx) => {
                  if (seg.percentage === 0) return null;
                  
                  return (
                    <path
                      key={idx}
                      d={seg.d}
                      fill="transparent"
                      stroke={seg.color}
                      strokeWidth="20"
                      strokeLinecap="round"
                      className="transition-all duration-300 hover:opacity-90"
                    />
                  );
                })}
              </svg>

              {/* Center Text displaying volume */}
              <div className="absolute text-center">
                <span className="block text-2xl font-black text-slate-800">{totalTickets}</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tickets</span>
              </div>
            </div>

            {/* Legend checklist */}
            <div className="flex flex-col gap-3 text-xs w-full max-w-[200px]">
              {donutSegments.map((seg, idx) => (
                <div key={idx} className="flex items-center justify-between font-semibold">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: seg.color }}></div>
                    <span className="text-slate-600">{seg.label}</span>
                  </div>
                  <div className="text-slate-400 flex gap-2">
                    <span>{seg.count}</span>
                    <span className="text-[10px] text-slate-300">({seg.percentage.toFixed(0)}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Legend footer */}
          <div className="flex justify-between items-center text-xs text-slate-400 font-medium select-none px-2 pt-2 border-t border-slate-100">
            <span>Color Encoded Segments</span>
            <span>Urgencies</span>
          </div>
        </div>

      </div>
    </div>
  );
};
