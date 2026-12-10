'use client';

import React, { createContext, useContext } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { commissionsApi, disputesApi } from '../lib/api';
import {
  CommissionLedgerEntry,
  PlatformFeeLedgerEntry,
  SettlementBatch,
  Dispute,
} from '../types';

interface FinanceContextType {
  commissionLedger: CommissionLedgerEntry[];
  platformFeeLedger: PlatformFeeLedgerEntry[];
  settlementBatches: SettlementBatch[];
  disputes: Dispute[];
  isLoadingFinance: boolean;
  settleCommissions: (
    salespersonId: string,
    commissionEntryIds: string[],
    payoutMethod: 'Telebirr B2C' | 'CBE Direct Transfer' | 'Awash Bank Transfer',
    transactionReference: string,
    receiptImageUrl?: string
  ) => Promise<boolean>;
  settlePlatformFee?: (
    payoutMethod: string,
    transactionReference: string,
    receiptImageUrl?: string,
    amount?: number
  ) => Promise<boolean>;
  createDispute: (
    orderId: string,
    category: Dispute['category'],
    reason: string,
    raisedByRole: 'salesperson' | 'supplier' | 'customer',
    raisedByName: string
  ) => Promise<boolean>;
  resolveDispute: (disputeId: string, decision: string, note: string) => Promise<boolean>;
  updateDisputeStatus: (disputeId: string, status: 'UNDER_REVIEW' | 'AWAITING_EVIDENCE') => Promise<boolean>;
  submitDisputeEvidence: (
    disputeId: string,
    data: {
      evidenceType: Dispute['evidence'][number]['evidenceType'];
      content: string;
      attachmentUrl?: string;
    }
  ) => Promise<boolean>;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = useQueryClient();

  const { data: commissionsData, isLoading: loadingCommissions } = useQuery({
    queryKey: ['commissions'],
    queryFn: () => commissionsApi.getAll(),
  });

  const { data: batchesData, isLoading: loadingBatches } = useQuery({
    queryKey: ['settlementBatches'],
    queryFn: () => commissionsApi.getBatches(),
  });

  const { data: disputesData, isLoading: loadingDisputes } = useQuery({
    queryKey: ['disputes'],
    queryFn: () => disputesApi.getAll(),
  });

  const commissionLedger = commissionsData?.commissions || [];
  const rawBatches = batchesData?.batches || [];

  const settlementBatches: SettlementBatch[] = rawBatches.map((b: any) => ({
    id: b.id,
    batchNumber: b.batchNumber,
    recipientType: 'salesperson' as const,
    recipientId: b.salespersonId || '',
    recipientName: b.recipientName || 'Sales Agent',
    totalAmount: Number(b.totalAmount),
    commissionLedgerIds: [],
    payoutMethod: (b.payoutMethod as any) || 'Telebirr B2C',
    destinationAccount: b.destinationAccount || '',
    transactionReference: b.transactionReference || '',
    status: (b.status as any) || 'settled',
    settledAt: b.settledAt || new Date().toISOString(),
    createdByName: 'Finance Ops Desk',
  }));

  const disputes = disputesData?.disputes || [];
  // Derive platform fee ledger from orders/commission calculations
  const platformFeeLedger: PlatformFeeLedgerEntry[] = commissionLedger.map((c) => ({
    id: 'fee_' + c.id,
    orderId: c.orderId,
    orderNumber: c.orderNumber,
    supplierId: c.supplierId,
    supplierName: c.supplierName,
    amount: Math.round(Number(c.amount) * 0.167), // ~2% platform fee relative to 12% commission
    rate: 0.02,
    status: c.status === 'paid' ? ('paid' as const) : c.status === 'eligible' ? ('secured' as const) : ('accrued' as const),
    createdAt: c.createdAt,
  }));

  const settleMutation = useMutation({
    mutationFn: (data: {
      salespersonId: string;
      payoutMethod: string;
      transactionReference: string;
      entryIds?: string[];
      receiptImageUrl?: string;
    }) => commissionsApi.settle(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['commissions'] });
      queryClient.invalidateQueries({ queryKey: ['settlementBatches'] });
      queryClient.invalidateQueries({ queryKey: ['salesPartners'] });
      queryClient.invalidateQueries({ queryKey: ['auditLogs'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });

  const settlePlatformFeeMutation = useMutation({
    mutationFn: (data: {
      payoutMethod: string;
      transactionReference: string;
      receiptImageUrl?: string;
      amount?: number;
    }) => commissionsApi.settlePlatformFee(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['commissions'] });
      queryClient.invalidateQueries({ queryKey: ['settlementBatches'] });
      queryClient.invalidateQueries({ queryKey: ['auditLogs'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });

  const createDisputeMutation = useMutation({
    mutationFn: (data: { orderId: string; category: string; reason: string }) =>
      disputesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['disputes'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['auditLogs'] });
    },
  });

  const resolveDisputeMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: { resolutionDecision: string; resolutionNote: string } }) =>
      disputesApi.resolve(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['disputes'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['commissions'] });
      queryClient.invalidateQueries({ queryKey: ['auditLogs'] });
    },
  });

  const settleCommissions = async (
    salespersonId: string,
    commissionEntryIds: string[],
    payoutMethod: 'Telebirr B2C' | 'CBE Direct Transfer' | 'Awash Bank Transfer',
    transactionReference: string,
    receiptImageUrl?: string
  ): Promise<boolean> => {
    await settleMutation.mutateAsync({
      salespersonId,
      payoutMethod,
      transactionReference,
      entryIds: commissionEntryIds,
      receiptImageUrl,
    });
    return true;
  };

  const settlePlatformFee = async (
    payoutMethod: string,
    transactionReference: string,
    receiptImageUrl?: string,
    amount?: number
  ): Promise<boolean> => {
    await settlePlatformFeeMutation.mutateAsync({
      payoutMethod,
      transactionReference,
      receiptImageUrl,
      amount,
    });
    return true;
  };

  const updateDisputeStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'UNDER_REVIEW' | 'AWAITING_EVIDENCE' }) =>
      disputesApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['disputes'] });
      queryClient.invalidateQueries({ queryKey: ['auditLogs'] });
    },
  });

  const submitDisputeEvidenceMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: {
      evidenceType: Dispute['evidence'][number]['evidenceType'];
      content: string;
      attachmentUrl?: string;
    } }) => disputesApi.addEvidence(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['disputes'] });
      queryClient.invalidateQueries({ queryKey: ['auditLogs'] });
    },
  });

  const createDispute = async (
    orderId: string,
    category: Dispute['category'],
    reason: string,
    _raisedByRole: 'salesperson' | 'supplier' | 'customer',
    _raisedByName: string
  ): Promise<boolean> => {
    await createDisputeMutation.mutateAsync({ orderId, category, reason });
    return true;
  };

  const resolveDispute = async (disputeId: string, decision: string, note: string): Promise<boolean> => {
    await resolveDisputeMutation.mutateAsync({
      id: disputeId,
      data: { resolutionDecision: decision, resolutionNote: note },
    });
    return true;
  };

  const updateDisputeStatus = async (disputeId: string, status: 'UNDER_REVIEW' | 'AWAITING_EVIDENCE'): Promise<boolean> => {
    await updateDisputeStatusMutation.mutateAsync({ id: disputeId, status });
    return true;
  };

  const submitDisputeEvidence = async (
    disputeId: string,
    data: {
      evidenceType: Dispute['evidence'][number]['evidenceType'];
      content: string;
      attachmentUrl?: string;
    }
  ): Promise<boolean> => {
    await submitDisputeEvidenceMutation.mutateAsync({ id: disputeId, data });
    return true;
  };

  return (
    <FinanceContext.Provider
      value={{
        commissionLedger,
        platformFeeLedger,
        settlementBatches,
        disputes,
        isLoadingFinance: loadingCommissions || loadingBatches || loadingDisputes,
        settleCommissions,
        settlePlatformFee,
        createDispute,
        resolveDispute,
        updateDisputeStatus,
        submitDisputeEvidence,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) throw new Error('useFinance must be used within a FinanceProvider');
  return context;
};
