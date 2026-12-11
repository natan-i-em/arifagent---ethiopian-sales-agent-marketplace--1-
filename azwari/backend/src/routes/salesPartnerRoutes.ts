import { Router, Request, Response } from 'express';
import { prisma, VerificationStatus } from '../prisma.js';
import { requireAuth, requireRole, AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { centsToEtb } from '../config/walletConfig.js';
import { SmsEthiopiaService } from '../services/smsEthiopiaService.js';
import { cacheService } from '../services/cacheService.js';
import { realtimeEmitter } from './realtimeRoutes.js';

export const salesPartnerRouter = Router();

const formatPartner = (sp: any) => ({
  id: sp.id,
  fullName: sp.fullName,
  phone: sp.phone,
  telegramUsername: sp.telegramUsername || undefined,
  idNumber: sp.idNumber || 'ID-ET-' + sp.id.substring(3),
  verificationStatus: (sp.verificationStatus.toLowerCase() as any) || 'verified',
  city: sp.city,
  subcity: sp.subcity,
  payoutDestination: {
    provider: sp.payoutProvider === 'CBE' ? ('CBE' as const) : ('Telebirr' as const),
    accountNumber: sp.payoutAccountNumber,
    accountHolderName: sp.payoutAccountName,
  },
  totalAttributedSales: Number(sp.totalAttributedSales || 0),
  pendingCommissions: sp.wallet ? centsToEtb(sp.wallet.lockedBalance) : Number(sp.pendingCommissions || 0),
  eligibleCommissions: sp.wallet ? centsToEtb(sp.wallet.availableBalance) : Number(sp.eligibleCommissions || 0),
  paidCommissions: Number(sp.paidCommissions || 0),
  enrolledProductIds: Array.isArray(sp.enrolledProductIds) ? sp.enrolledProductIds : [],
  referralCode: sp.referralCode,
  joinedAt: sp.createdAt.toISOString(),
});

/**
 * GET /api/sales-partners
 */
salesPartnerRouter.get('/', async (_req: Request, res: Response) => {
  try {
    const cacheKey = 'cache:salesPartners:active:v2';
    const cached = await cacheService.get(cacheKey);
    if (cached) {
      res.status(200).json(cached);
      return;
    }

    const partners = await prisma.salesPartner.findMany({
      where: { archivedAt: null },
      include: { wallet: true },
      orderBy: { createdAt: 'desc' },
    });

    const responsePayload = {
      success: true,
      count: partners.length,
      salesPartners: partners.map(formatPartner),
    };
    await cacheService.set(cacheKey, responsePayload, 180);
    res.status(200).json(responsePayload);
  } catch (error: any) {
    console.error('[Get Sales Partners Error]', error);
    res.status(500).json({ success: false, error: error.message || 'Failed to fetch sales partners' });
  }
});

/**
 * GET /api/sales-partners/:id
 */
salesPartnerRouter.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const cacheKey = `cache:salesPartners:active:v2:${id}`;
    const cached = await cacheService.get(cacheKey);
    if (cached) {
      res.status(200).json(cached);
      return;
    }

    const partner = await prisma.salesPartner.findFirst({
      where: { id, archivedAt: null },
      include: { wallet: true },
    });

    if (!partner) {
      res.status(404).json({ success: false, error: 'Sales partner not found' });
      return;
    }

    const responsePayload = { success: true, salesPartner: formatPartner(partner) };
    await cacheService.set(cacheKey, responsePayload, 180);
    res.status(200).json(responsePayload);
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * PATCH /api/sales-partners/:id
 */
salesPartnerRouter.patch('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { payoutProvider, payoutAccountNumber, payoutAccountName, subcity } = req.body;

    const activePartner = await prisma.salesPartner.findFirst({ where: { id, archivedAt: null }, select: { id: true } });
    if (!activePartner) {
      res.status(404).json({ success: false, error: 'Sales partner not found' });
      return;
    }

    const updated = await prisma.salesPartner.update({
      where: { id },
      include: { wallet: true },
      data: {
        ...(payoutProvider ? { payoutProvider: payoutProvider === 'CBE' ? 'CBE' : 'TELEBIRR' } : {}),
        ...(payoutAccountNumber ? { payoutAccountNumber } : {}),
        ...(payoutAccountName ? { payoutAccountName } : {}),
        ...(subcity ? { subcity } : {}),
      },
    });

    await cacheService.delPattern('cache:salesPartners:*');
    realtimeEmitter.emit('change', { type: 'SALES_PARTNER_UPDATED', salesPartnerId: id });

    res.status(200).json({ success: true, salesPartner: formatPartner(updated) });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/sales-partners/:id/verify
 * Admin verifies or rejects sales agent registration
 */
salesPartnerRouter.post(
  '/:id/verify',
  requireAuth,
  requireRole('admin'),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const { status = 'verified' } = req.body;
      const activePartner = await prisma.salesPartner.findFirst({ where: { id, archivedAt: null }, select: { id: true } });
      if (!activePartner) {
        res.status(404).json({ success: false, error: 'Sales partner not found' });
        return;
      }

      const statusMap: Record<string, VerificationStatus> = {
        verified: VerificationStatus.VERIFIED,
        pending: VerificationStatus.PENDING,
        unverified: VerificationStatus.UNVERIFIED,
        rejected: VerificationStatus.REJECTED,
      };

      const targetStatus = statusMap[status.toLowerCase()] || VerificationStatus.VERIFIED;

      const updated = await prisma.salesPartner.update({
        where: { id },
        data: { verificationStatus: targetStatus },
        include: { wallet: true },
      });

      // Also update any matching waitlist entry
      if (updated.phone) {
        await prisma.waitlistEntry.updateMany({
          where: { phone: updated.phone },
          data: { status: targetStatus === VerificationStatus.VERIFIED ? 'onboarded' : 'waitlisted' },
        });

        if (targetStatus === VerificationStatus.VERIFIED) {
          SmsEthiopiaService.sendSms({
            recipientPhone: updated.phone,
            messageBody: `Azwari Approval: Congratulations ${updated.fullName}! Your sales agent account has been approved by admin. You can now log in at https://azwari.et to access your catalog and earn commissions!`,
            orderNumber: updated.id,
            templateName: 'agent_approved',
          }).catch(() => {});
        }
      }

      await cacheService.delPattern('cache:salesPartners:*');
      realtimeEmitter.emit('change', { type: 'SALES_PARTNER_UPDATED', salesPartnerId: id });

      res.status(200).json({ success: true, salesPartner: formatPartner(updated) });
    } catch (error: any) {
      console.error('[Verify Sales Partner Error]', error);
      res.status(500).json({ success: false, error: error.message });
    }
  }
);
