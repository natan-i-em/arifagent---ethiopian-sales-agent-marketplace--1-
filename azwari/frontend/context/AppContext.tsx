'use client';

import React, { createContext, useContext } from 'react';
import { AuthProvider, useAuth } from './AuthContext';
import { CatalogProvider, useCatalog } from './CatalogContext';
import { OrdersProvider, useOrders } from './OrdersContext';
import { FinanceProvider, useFinance } from './FinanceContext';
import { WaitlistProvider, useWaitlist } from './WaitlistContext';
import { useRealtimeSync } from '../lib/useRealtimeSync';
import {
  Role,
  AppView,
  AuthUser,
  Business,
  SalesPartnerProfile,
  Product,
  Order,
  CommissionLedgerEntry,
  PlatformFeeLedgerEntry,
  SettlementBatch,
  Dispute,
  SmsMessage,
  VerificationStatus,
  PaymentMethodProvider,
  SupplierPaymentAccount,
  WaitlistEntry,
} from '../types';
//agian the above should be from backend

export interface AppContextType {
  currentUser: AuthUser | null;
  isAuthLoading: boolean;
  activeRole: Role;
  setActiveRole: (role: Role) => void;
  selectedSupplierId: string;
  setSelectedSupplierId: (id: string) => void;
  selectedSalespersonId: string;
  setSelectedSalespersonId: (id: string) => void;
  selectedCustomerToken: string;
  setSelectedCustomerToken: (token: string) => void;

  businesses: Business[];
  salesPartners: SalesPartnerProfile[];
  products: Product[];
  orders: Order[];
  commissionLedger: CommissionLedgerEntry[];
  platformFeeLedger: PlatformFeeLedgerEntry[];
  settlementBatches: SettlementBatch[];
  disputes: Dispute[];
  waitlist: WaitlistEntry[];
  showWaitlistModal: boolean;
  setShowWaitlistModal: (open: boolean) => void;
  waitlistRolePreference: 'sales_agent' | 'supplier';
  setWaitlistRolePreference: (role: 'sales_agent' | 'supplier') => void;
  recentSmsAlert: SmsMessage | null;
  dismissSmsAlert: () => void;

  // Actions
  joinWaitlist: (data: {
    fullName: string;
    phone: string;
    role: 'sales_agent' | 'supplier';
    subcity: string;
    telegramUsername?: string;
    categoryOrChannel: string;
    estimatedScale: string;
    referralCodeUsed?: string;
  }) => { success: boolean; entry: WaitlistEntry };
  inviteWaitlistEntry: (id: string) => boolean;

  createOrder: (orderData: {
    productId: string;
    variantId?: string;
    quantity: number;
    buyerName: string;
    buyerPhone: string;
    deliverySubcity: string;
    specificAddress: string;
    preferredDate: string;
    preferredTimeSlot: string;
    specialInstructions?: string;
    paymentAccountId: string;
    consentMethod: 'phone_call' | 'telegram_chat' | 'in_person_verbal';
    salesPartnerId?: string;
  }) => Promise<{ success: boolean; order?: Order; error?: string }>;

  submitPaymentEvidence: (
    orderId: string,
    evidence: {
      provider: PaymentMethodProvider;
      transactionReference: string;
      amountShown: number;
      receiptNote?: string;
      receiptMockImage?: string;
    }
  ) => boolean;

  verifyPayment: (orderId: string, approved: boolean, reason?: string) => boolean;
  scheduleDelivery: (
    orderId: string,
    details: {
      assignedDriverName: string;
      assignedDriverPhone: string;
      scheduledDate: string;
      scheduledTimeSlot: string;
      notes?: string;
    }
  ) => boolean;
  dispatchOrder: (orderId: string) => boolean;
  markOrderDelivered: (orderId: string, proofNotes?: string) => boolean;
  extendPaymentWindow: (orderId: string) => boolean;
  cancelOrder: (orderId: string, reason: string) => boolean;
  confirmStock: (orderId: string, decision: 'confirm' | 'reject') => Promise<{ success: boolean; message: string; order?: Order }>;

  createProduct: (product: Partial<Product>) => boolean;
  updateProduct: (productId: string, updates: Partial<Product>) => boolean;
  deleteProduct: (productId: string, permanent?: boolean) => boolean;
  updateBusinessProfile: (businessId: string, updates: Partial<Business>) => Promise<boolean>;
  addPaymentAccount: (businessId: string, accountData: Omit<SupplierPaymentAccount, 'id' | 'verified'>) => Promise<boolean>;
  deletePaymentAccount: (businessId: string, accountId: string) => Promise<boolean>;
  enrollSalesperson: (salespersonId: string, productId: string) => boolean;
  settleCommissions: (
    salespersonId: string,
    commissionEntryIds: string[],
    payoutMethod: 'Telebirr B2C' | 'CBE Direct Transfer' | 'Awash Bank Transfer',
    transactionReference: string,
    receiptImageUrl?: string
  ) => Promise<boolean>;
  settlePlatformFee?: (
    channel: string,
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
  verifyBusiness: (businessId: string, status: VerificationStatus) => boolean;
  registerSupplier: (supplierData: {
    businessName?: string;
    name?: string;
    tradeName?: string;
    tinNumber?: string;
    licenseNumber?: string;
    subcity?: string;
    specificLocation?: string;
    phone?: string;
    email?: string;
    contactEmail?: string;
    primaryBank?: {
      provider: PaymentMethodProvider;
      accountNumber: string;
      accountHolderName: string;
    };
    password?: string;
    [key: string]: any;
  }) => Promise<{ success: boolean; business?: Business; error?: string }>;
  registerSalesAgent: (agentData: {
    fullName: string;
    phone: string;
    email?: string;
    password?: string;
    subcity: string;
    telegramUsername?: string;
    payoutProvider: 'Telebirr' | 'CBE';
    payoutAccountNumber: string;
    payoutAccountName: string;
  }) => Promise<{ success: boolean; agent?: SalesPartnerProfile; error?: string }>;

  // Auth & RBAC
  currentView: AppView;
  setCurrentView: (view: AppView) => void;
  permissionError: string | null;
  dismissPermissionError: () => void;
  authRolePreference: 'salesperson' | 'supplier' | 'admin';
  setAuthRolePreference: (role: 'salesperson' | 'supplier' | 'admin') => void;
  login: (credentials: {
    emailOrPhone: string;
    password?: string;
    role?: 'salesperson' | 'supplier' | 'admin';
    entityId?: string;
  }) => Promise<{ success: boolean; user?: AuthUser; error?: string }>;
  logout: () => void;

  resetToDemoData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const AppFacadeBridge: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const auth = useAuth();
  const catalog = useCatalog();
  const orders = useOrders();
  const finance = useFinance();
  const waitlist = useWaitlist();

  // Listen for real-time live events to invalidate and update queries with <200ms latency
  useRealtimeSync();

  const resetToDemoData = () => {
    window.location.reload();
  };

  const facadeValue: AppContextType = {
    // Auth
    currentUser: auth.currentUser,
    isAuthLoading: auth.isAuthLoading,
    activeRole: auth.activeRole,
    setActiveRole: auth.setActiveRole,
    currentView: auth.currentView,
    setCurrentView: auth.setCurrentView,
    permissionError: auth.permissionError,
    dismissPermissionError: auth.dismissPermissionError,
    authRolePreference: auth.authRolePreference,
    setAuthRolePreference: auth.setAuthRolePreference,
    selectedSupplierId: auth.selectedSupplierId,
    setSelectedSupplierId: auth.setSelectedSupplierId,
    selectedSalespersonId: auth.selectedSalespersonId,
    setSelectedSalespersonId: auth.setSelectedSalespersonId,
    selectedCustomerToken: auth.selectedCustomerToken,
    setSelectedCustomerToken: auth.setSelectedCustomerToken,
    login: auth.login,
    logout: auth.logout,
    registerSupplier: auth.registerSupplier,
    registerSalesAgent: auth.registerSalesAgent,

    // Catalog & Merchants
    products: catalog.products,
    businesses: catalog.businesses,
    salesPartners: catalog.salesPartners,
    createProduct: catalog.createProduct,
    updateProduct: catalog.updateProduct,
    deleteProduct: catalog.deleteProduct,
    enrollSalesperson: catalog.enrollSalesperson,
    updateBusinessProfile: catalog.updateBusinessProfile,
    verifyBusiness: catalog.verifyBusiness,
    addPaymentAccount: catalog.addPaymentAccount,
    deletePaymentAccount: catalog.deletePaymentAccount,

    // Orders
    orders: orders.orders,
    createOrder: orders.createOrder,
    submitPaymentEvidence: orders.submitPaymentEvidence,
    verifyPayment: orders.verifyPayment,
    scheduleDelivery: orders.scheduleDelivery,
    dispatchOrder: orders.dispatchOrder,
    markOrderDelivered: orders.markOrderDelivered,
    extendPaymentWindow: orders.extendPaymentWindow,
    cancelOrder: orders.cancelOrder,
    confirmStock: orders.confirmStock,

    // Finance & Compliance
    commissionLedger: finance.commissionLedger,
    platformFeeLedger: finance.platformFeeLedger,
    settlementBatches: finance.settlementBatches,
    disputes: finance.disputes,
    settleCommissions: finance.settleCommissions,
    settlePlatformFee: finance.settlePlatformFee,
    createDispute: finance.createDispute,
    resolveDispute: finance.resolveDispute,
    updateDisputeStatus: finance.updateDisputeStatus,
    submitDisputeEvidence: finance.submitDisputeEvidence,

    // Waitlist
    waitlist: waitlist.waitlist,
    showWaitlistModal: waitlist.showWaitlistModal,
    setShowWaitlistModal: waitlist.setShowWaitlistModal,
    waitlistRolePreference: waitlist.waitlistRolePreference,
    setWaitlistRolePreference: waitlist.setWaitlistRolePreference,
    recentSmsAlert: waitlist.recentSmsAlert,
    dismissSmsAlert: waitlist.dismissSmsAlert,
    joinWaitlist: waitlist.joinWaitlist,
    inviteWaitlistEntry: waitlist.inviteWaitlistEntry,

    resetToDemoData,
  };

  return <AppContext.Provider value={facadeValue}>{children}</AppContext.Provider>;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <AuthProvider>
      <CatalogProvider>
        <OrdersProvider>
          <FinanceProvider>
            <WaitlistProvider>
              <AppFacadeBridge>{children}</AppFacadeBridge>
            </WaitlistProvider>
          </FinanceProvider>
        </OrdersProvider>
      </CatalogProvider>
    </AuthProvider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
