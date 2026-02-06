import React from 'react';
import { CheckCircle2, XCircle, Clock, Loader2 } from 'lucide-react';
import { TransactionStatus } from '../../types/enums';

interface TransactionStatusHeaderProps {
  status: string;
  reference: string;
}

const TransactionStatusHeader: React.FC<TransactionStatusHeaderProps> = ({ status, reference }) => {
  const getStatusConfig = (status: string) => {
    switch (status) {
      case TransactionStatus.APPROVED:
        return { icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-50', label: 'Payment Successful' };
      case TransactionStatus.DECLINED:
        return { icon: XCircle, color: 'text-red-500', bg: 'bg-red-50', label: 'Payment Declined' };
      case TransactionStatus.VOIDED:
        return { icon: XCircle, color: 'text-slate-500', bg: 'bg-slate-50', label: 'Payment Voided' };
      case TransactionStatus.ERROR:
        return { icon: XCircle, color: 'text-orange-500', bg: 'bg-orange-50', label: 'Payment Error' };
      default:
        return { icon: Clock, color: 'text-blue-500', bg: 'bg-blue-50', label: 'Processing Payment' };
    }
  };

  const config = getStatusConfig(status);

  return (
    <header className={`p-10 ${config.bg} flex flex-col items-center text-center gap-4`}>
      <div className={`w-20 h-20 ${config.bg} ${config.color} rounded-full flex items-center justify-center shadow-sm`}>
        <config.icon size={48} strokeWidth={2.5} />
      </div>
      <div>
        <h1 className={`text-4xl font-black ${config.color} tracking-tight`}>{config.label}</h1>
        <p className="text-slate-500 font-medium mt-1">
          Reference: <span className="font-mono text-slate-900">{reference}</span>
        </p>
      </div>

      {status === TransactionStatus.PENDING && (
        <div className="flex items-center gap-2 px-4 py-2 bg-white/50 backdrop-blur rounded-full border border-blue-100 text-blue-600 text-xs font-bold animate-pulse">
          <Loader2 className="animate-spin" size={14} />
          UPDATING REAL-TIME STATUS...
        </div>
      )}
    </header>
  );
};

export default TransactionStatusHeader;
