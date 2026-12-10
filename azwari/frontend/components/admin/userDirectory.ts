import { SalesPartnerProfile } from '../../types';

export type DirectoryRole = 'admin' | 'salesperson' | 'supplier';

export interface DirectoryAccount {
  id: string;
  email: string;
  fullName: string | null;
  phone: string | null;
  role: string;
  subcity: string | null;
  createdAt: string;
}

export interface UnifiedUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: DirectoryRole;
  subcity: string;
  status: string;
  metadata?: string;
  secondaryMeta?: string;
  createdAt: string;
}

interface DirectoryBusiness {
  id: string;
  name: string;
  contactEmail: string;
  phone: string;
  subcity: string;
  tinNumber: string;
  tradeName: string;
  commissionReserveBalance: number;
  verificationStatus: string;
  createdAt: string;
}

interface DirectorySalesPartner {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  subcity: string;
  referralCode: string;
  payoutDestination?: SalesPartnerProfile['payoutDestination'];
  totalAttributedSales: number;
  verificationStatus: string;
  joinedAt: string;
}

interface CurrentDirectoryUser {
  id: string;
  email?: string;
  name?: string;
  phone?: string;
  role?: string;
  createdAt?: string;
}

const normalizeEmail = (email?: string | null) => {
  const normalized = email?.trim().toLowerCase() || '';
  return normalized === '—' ? '' : normalized;
};

const normalizePhone = (phone?: string | null) => {
  let digits = phone?.replace(/\D/g, '') || '';
  if (digits.startsWith('251') && digits.length === 12) digits = digits.slice(3);
  if (digits.startsWith('0') && digits.length === 10) digits = digits.slice(1);
  return digits;
};

const asRole = (role?: string | null): DirectoryRole | null =>
  role === 'admin' || role === 'supplier' || role === 'salesperson' ? role : null;

export const buildUnifiedUsers = ({
  accounts,
  businesses,
  salesPartners,
  currentUser,
}: {
  accounts: DirectoryAccount[];
  businesses: DirectoryBusiness[];
  salesPartners: DirectorySalesPartner[];
  currentUser?: CurrentDirectoryUser | null;
}): UnifiedUser[] => {
  const users: UnifiedUser[] = [];

  const findMatch = (role: DirectoryRole, email?: string | null, phone?: string | null) => {
    const normalizedEmail = normalizeEmail(email);
    const normalizedPhone = normalizePhone(phone);
    return users.find((user) => {
      if (user.role !== role) return false;
      return (
        (normalizedEmail !== '' && normalizeEmail(user.email) === normalizedEmail) ||
        (normalizedPhone.length >= 9 && normalizePhone(user.phone) === normalizedPhone)
      );
    });
  };

  const addAccount = (account: DirectoryAccount) => {
    const role = asRole(account.role);
    if (!role) return;
    const existing = findMatch(role, account.email, account.phone);
    if (existing) {
      existing.name = existing.name || account.fullName || account.email.split('@')[0];
      existing.email = existing.email || account.email;
      existing.phone = existing.phone === '—' ? account.phone || '—' : existing.phone;
      existing.subcity = existing.subcity === '—' ? account.subcity || '—' : existing.subcity;
      return;
    }

    users.push({
      id: account.id,
      name: account.fullName?.trim() || account.email.split('@')[0] || 'Unnamed account',
      email: account.email || '—',
      phone: account.phone || '—',
      role,
      subcity: account.subcity || '—',
      status: 'Registered',
      metadata: `Account ID: ${account.id.substring(0, 8)}`,
      createdAt: account.createdAt,
    });
  };

  accounts.forEach(addAccount);

  if (currentUser) {
    const role = asRole(currentUser.role);
    const email = normalizeEmail(currentUser.email);
    if (role && !findMatch(role, email, currentUser.phone)) {
      addAccount({
        id: currentUser.id,
        email: currentUser.email || '',
        fullName: currentUser.name || null,
        phone: currentUser.phone || null,
        role,
        subcity: null,
        createdAt: currentUser.createdAt || new Date().toISOString(),
      });
    }
  }

  businesses.forEach((business) => {
    const email = normalizeEmail(business.contactEmail);
    const existing = findMatch('supplier', email, business.phone);
    const metadata = `TIN: ${business.tinNumber} · Trade: ${business.tradeName}`;
    const secondaryMeta = `Reserve Balance: ETB ${Number(business.commissionReserveBalance || 0).toLocaleString()}`;
    const status = business.verificationStatus === 'verified'
      ? 'Verified KYC'
      : business.verificationStatus === 'rejected'
      ? 'KYC rejected'
      : business.verificationStatus === 'pending'
      ? 'Pending KYC'
      : 'KYC not verified';
    if (existing) {
      existing.name = business.name || existing.name;
      existing.email = business.contactEmail || existing.email;
      existing.phone = business.phone || existing.phone;
      existing.subcity = business.subcity || existing.subcity;
      existing.status = status;
      existing.metadata = metadata;
      existing.secondaryMeta = secondaryMeta;
      if (business.createdAt && new Date(business.createdAt) < new Date(existing.createdAt)) {
        existing.createdAt = business.createdAt;
      }
      return;
    }

    users.push({
      id: business.id,
      name: business.name,
      email: business.contactEmail || '—',
      phone: business.phone || '—',
      role: 'supplier',
      subcity: business.subcity || '—',
      status,
      metadata,
      secondaryMeta,
      createdAt: business.createdAt || new Date().toISOString(),
    });
  });

  salesPartners.forEach((partner) => {
    const email = (partner as SalesPartnerProfile & { email?: string }).email;
    const existing = findMatch('salesperson', email, partner.phone);
    const payoutDetails = partner.payoutDestination
      ? `${partner.payoutDestination.provider} (${partner.payoutDestination.accountNumber})`
      : 'Telebirr';
    const metadata = `Referral Code: ${partner.referralCode} · ${payoutDetails}`;
    const secondaryMeta = `Attributed GMV: ETB ${Number(partner.totalAttributedSales || 0).toLocaleString()}`;
    const status = partner.verificationStatus === 'verified'
      ? 'Verified sales agent'
      : partner.verificationStatus === 'rejected'
      ? 'Verification rejected'
      : partner.verificationStatus === 'pending'
      ? 'Verification pending'
      : 'Sales agent';
    if (existing) {
      existing.name = partner.fullName || existing.name;
      existing.email = email || existing.email;
      existing.phone = partner.phone || existing.phone;
      existing.subcity = partner.subcity || existing.subcity;
      existing.status = status;
      existing.metadata = metadata;
      existing.secondaryMeta = secondaryMeta;
      if (partner.joinedAt && new Date(partner.joinedAt) < new Date(existing.createdAt)) {
        existing.createdAt = partner.joinedAt;
      }
      return;
    }

    users.push({
      id: partner.id,
      name: partner.fullName,
      email: email || '—',
      phone: partner.phone || '—',
      role: 'salesperson',
      subcity: partner.subcity || '—',
      status,
      metadata,
      secondaryMeta,
      createdAt: partner.joinedAt || new Date().toISOString(),
    });
  });

  return users.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};
