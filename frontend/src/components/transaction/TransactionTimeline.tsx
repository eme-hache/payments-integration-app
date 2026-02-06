import React from 'react';
import { Calendar } from 'lucide-react';
import { TransactionStatus } from '../../types/enums';

interface TransactionTimelineProps {
  status: string;
  createdAt: string;
}

const TransactionTimeline: React.FC<TransactionTimelineProps> = ({ status, createdAt }) => {
  return (
    <section>
      <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
        <Calendar size={14} /> Transaction History
      </h3>
      <div className="space-y-4 relative">
        <div className="absolute left-[7px] top-2 bottom-2 w-0.5 bg-slate-100" />
        
        <div className="relative pl-6 flex items-start gap-3">
          <div className="absolute left-0 top-1.5 w-4 h-4 rounded-full bg-green-500 border-4 border-white shadow-sm" />
          <div className="flex flex-col">
            <span className="text-xs font-black text-slate-900 leading-none">Transaction Initialized</span>
            <span className="text-[10px] text-slate-400">{new Date(createdAt).toLocaleTimeString()}</span>
          </div>
        </div>

        <div className="relative pl-6 flex items-start gap-3">
          <div className={`absolute left-0 top-1.5 w-4 h-4 rounded-full ${status !== TransactionStatus.PENDING ? 'bg-green-500' : 'bg-blue-400'} border-4 border-white shadow-sm`} />
          <div className="flex flex-col">
            <span className="text-xs font-black text-slate-900 leading-none">Gateway Processing</span>
            <span className="text-[10px] text-slate-400">Request sent to Wompi</span>
          </div>
        </div>

        {status !== TransactionStatus.PENDING && (
          <div className="relative pl-6 flex items-start gap-3">
            <div className={`absolute left-0 top-1.5 w-4 h-4 rounded-full ${status === TransactionStatus.APPROVED ? 'bg-green-500' : 'bg-red-500'} border-4 border-white shadow-sm`} />
            <div className="flex flex-col">
              <span className="text-xs font-black text-slate-900 leading-none">Resolved: {status}</span>
              <span className="text-[10px] text-slate-400">{new Date().toLocaleTimeString()}</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default TransactionTimeline;
