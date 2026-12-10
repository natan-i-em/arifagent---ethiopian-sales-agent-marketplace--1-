import { Router, Response } from 'express';
import { prisma } from '../prisma.js';
import { requireAuth, requireRole, AuthenticatedRequest } from '../middleware/authMiddleware.js';
import {
  validateBody,
  CreateDisputeSchema,
  DisputeEvidenceSchema,
  ResolveDisputeSchema,
  UpdateDisputeStatusSchema,
} from '../middleware/zodValidators.js';
import { cacheService } from '../services/cacheService.js';
import { WalletService } from '../services/walletService.js';
import { realtimeEmitter } from './realtimeRoutes.js';

export const disputeRouter = Router();

const prismaToUiDisputeStatus = (status: string) => status.toLowerCase();

const invalidateDisputeCaches = async () => {
  await Promise.all([
    cacheService.delPattern('cache:disputes:*'),
    cacheService.delPattern('cache:orders:*'),
    cacheService.delPattern('cache:commissions:*'),
    cacheService.delPattern('cache:salesPartners:*'),
    cacheService.delPattern('cache:wallet:*'),
  ]);
};

const disputeInclude = {
  order: {
    include: {
      commissionEscrow: true,
      paymentReceipts: true,
    },
  },
  evidence: { orderBy: { createdAt: 'asc' as const } },
};

const formatDispute = (dispute: any) => ({
  id: dispute.id,
  disputeNumber: dispute.disputeNumber,
  orderId: dispute.orderId,
  orderNumber: dispute.order?.orderNumber || 'ORD-N/A',
  orderStatus: dispute.order?.status || undefined,
  orderTotal: dispute.order?.totalAmount ? Number(dispute.order.totalAmount) : undefined,
  commissionAmount: dispute.order?.commissionAmount ? Number(dispute.order.commissionAmount) : undefined,
  commissionStatus: dispute.order?.commissionEscrow?.status || undefined,
  paymentReceipts: (dispute.order?.paymentReceipts || []).map((receipt: any) => ({
    provider: receipt.provider,
    transactionReference: receipt.transactionReference,
    amount: Number(receipt.amountTransferred),
    imageUrl: receipt.receiptImageUrl || undefined,
    verifiedAt: receipt.verifiedAt?.toISOString(),
    rejectionReason: receipt.rejectionReason || undefined,
    createdAt: receipt.createdAt.toISOString(),
  })),
  raisedByRole: dispute.raisedByRole,
  raisedByName: dispute.raisedByName,
  category: dispute.category,
  reason: dispute.reason,
  status: prismaToUiDisputeStatus(dispute.status),
  previousOrderStatus: dispute.previousOrderStatus || undefined,
  resolutionDecision: dispute.resolutionDecision || undefined,
  resolutionNote: dispute.resolutionNote || undefined,
  resolvedAt: dispute.resolvedAt?.toISOString(),
  resolvedByAdmin: dispute.resolvedBy || undefined,
  evidence: (dispute.evidence || []).map((item: any) => ({
    id: item.id,
    evidenceType: item.evidenceType,
    content: item.content,
    attachmentUrl: item.attachmentUrl || undefined,
    submittedByRole: item.submittedByRole,
    submittedByName: item.submittedByName,
    createdAt: item.createdAt.toISOString(),
  })),
  createdAt: dispute.createdAt.toISOString(),
});

/**
 * GET /api/disputes
 * Role-scoped retrieval of disputes
 */
disputeRouter.get('/', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const user = req.user!;
    const cacheKey = `cache:disputes:${user.role}:${user.businessId || user.salesPartnerId || 'all'}`;
    const cached = await cacheService.get(cacheKey);
    if (cached) {
      res.status(200).json(cached);
      return;
    }

    let whereClause: any = {};
    if (user.role === 'supplier') {
      if (!user.businessId) {
        res.status(403).json({ success: false, error: 'No business profile linked to user' });
        return;
      }
      whereClause = { order: { businessId: user.businessId } };
    } else if (user.role === 'salesperson') {
      if (!user.salesPartnerId) {
        res.status(403).json({ success: false, error: 'No sales agent profile linked to user' });
        return;
      }
      whereClause = { order: { salesPartnerId: user.salesPartnerId } };
    } else if (user.role !== 'admin') {
      res.status(403).json({ success: false, error: 'Role cannot access disputes' });
      return;
    }

    const records = await prisma.dispute.findMany({
      where: whereClause,
      include: disputeInclude,
      orderBy: { createdAt: 'desc' },
    });
    const formatted = records.map(formatDispute);
    const responsePayload = { success: true, count: formatted.length, disputes: formatted };
    await cacheService.set(cacheKey, responsePayload, 60);
    res.status(200).json(responsePayload);
  } catch (error: any) {
    console.error('[Get Disputes Error]', error);
    res.status(500).json({ success: false, error: error.message || 'Failed to fetch disputes' });
  }
});

/**
 * POST /api/disputes
 * Opens a formal dispute on an order
 */
disputeRouter.post(
  '/',
  requireAuth,
  validateBody(CreateDisputeSchema),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const user = req.user!;
      if (!['supplier', 'salesperson'].includes(user.role)) {
        res.status(403).json({ success: false, error: 'Only involved suppliers or salespeople can open a dispute' });
        return;
      }
      const { orderId, category, reason } = req.body;
      const order = await prisma.order.findUnique({ where: { id: orderId } });
      if (!order) {
        res.status(404).json({ success: false, error: 'Order not found' });
        return;
      }
      if (
        (user.role === 'supplier' && order.businessId !== user.businessId) ||
        (user.role === 'salesperson' && order.salesPartnerId !== user.salesPartnerId)
      ) {
        res.status(403).json({ success: false, error: 'You are not a party to this order' });
        return;
      }
      if (order.status === 'DISPUTED') {
        res.status(409).json({ success: false, error: 'This order already has an active dispute' });
        return;
      }

      const disputeNumber = `DISP-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
      const dispute = await prisma.$transaction(async (tx: any) => {
        const created = await tx.dispute.create({
          data: {
            disputeNumber,
            orderId,
            raisedByRole: user.role,
            raisedByName: user.fullName || 'Azwari Member',
            category,
            reason,
            status: 'OPEN',
            previousOrderStatus: order.status,
          },
        });
        const orderUpdate = await tx.order.updateMany({
          where: { id: orderId, status: order.status },
          data: { status: 'DISPUTED' },
        });
        if (orderUpdate.count !== 1) {
          throw Object.assign(new Error('Order changed while the dispute was opening; refresh and try again'), { statusCode: 409 });
        }
        await tx.auditLog.create({
          data: {
            actorRole: user.role,
            actorName: user.fullName || 'User',
            action: 'OPEN_DISPUTE',
            entityType: 'Dispute',
            entityId: created.id,
            businessId: order.businessId,
            description: `Dispute #${created.disputeNumber} opened on order #${order.orderNumber} by ${user.role} ${user.fullName}. Category: ${category}.`,
          },
        });
        return created;
      });

      await invalidateDisputeCaches();
      realtimeEmitter.emit('change', { type: 'DISPUTE_CREATED', disputeId: dispute.id, orderId: dispute.orderId });
      res.status(201).json({
        success: true,
        dispute: formatDispute({ ...dispute, order, evidence: [] }),
      });
    } catch (error: any) {
      const status = error.statusCode || 500;
      if (status === 500) console.error('[Create Dispute Error]', error);
      res.status(status).json({ success: false, error: error.message || 'Failed to create dispute' });
    }
  }
);

/**
 * POST /api/disputes/:id/evidence
 * Adds a timestamped evidence item from an involved party or an admin.
 */
disputeRouter.post(
  '/:id/evidence',
  requireAuth,
  validateBody(DisputeEvidenceSchema),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const user = req.user!;
      const dispute = await prisma.dispute.findUnique({
        where: { id: req.params.id },
        include: { order: true },
      });
      if (!dispute) {
        res.status(404).json({ success: false, error: 'Dispute not found' });
        return;
      }
      const isParty =
        (user.role === 'supplier' && user.businessId === dispute.order.businessId) ||
        (user.role === 'salesperson' && user.salesPartnerId === dispute.order.salesPartnerId);
      if (user.role !== 'admin' && !isParty) {
        res.status(403).json({ success: false, error: 'You are not a party to this dispute' });
        return;
      }
      if (['RESOLVED', 'DISMISSED'].includes(dispute.status)) {
        res.status(409).json({ success: false, error: 'Evidence cannot be added to a closed dispute' });
        return;
      }

      const evidence = await prisma.$transaction(async (tx: any) => {
        const created = await tx.disputeEvidence.create({
          data: {
            disputeId: dispute.id,
            evidenceType: req.body.evidenceType,
            content: req.body.content,
            attachmentUrl: req.body.attachmentUrl || null,
            submittedByRole: user.role,
            submittedByName: user.fullName || user.role,
          },
        });
        await tx.auditLog.create({
          data: {
            actorRole: user.role,
            actorName: user.fullName || user.role,
            action: 'ADD_DISPUTE_EVIDENCE',
            entityType: 'Dispute',
            entityId: dispute.id,
            businessId: dispute.order.businessId,
            description: `Evidence added to dispute #${dispute.disputeNumber} by ${user.fullName || user.role}. Type: ${req.body.evidenceType}.`,
          },
        });
        return created;
      });

      await invalidateDisputeCaches();
      realtimeEmitter.emit('change', { type: 'DISPUTE_EVIDENCE_ADDED', disputeId: dispute.id });
      res.status(201).json({
        success: true,
        evidence: { ...evidence, createdAt: evidence.createdAt.toISOString() },
      });
    } catch (error: any) {
      console.error('[Add Dispute Evidence Error]', error);
      res.status(500).json({ success: false, error: error.message || 'Failed to add dispute evidence' });
    }
  }
);

/**
 * PATCH /api/disputes/:id/status
 * Admins move an open case into review or request evidence.
 */
disputeRouter.patch(
  '/:id/status',
  requireAuth,
  requireRole('admin'),
  validateBody(UpdateDisputeStatusSchema),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const user = req.user!;
      const { status } = req.body;
      const updated = await prisma.$transaction(async (tx: any) => {
        const dispute = await tx.dispute.findUnique({ where: { id: req.params.id }, include: { order: true } });
        if (!dispute) throw Object.assign(new Error('Dispute not found'), { statusCode: 404 });
        if (['RESOLVED', 'DISMISSED'].includes(dispute.status)) {
          throw Object.assign(new Error('Closed disputes cannot change status'), { statusCode: 409 });
        }
        if (status === dispute.status) {
          throw Object.assign(new Error(`Dispute is already ${status.toLowerCase().replace(/_/g, ' ')}`), { statusCode: 409 });
        }
        const result = await tx.dispute.updateMany({
          where: { id: dispute.id, status: dispute.status },
          data: { status },
        });
        if (result.count !== 1) throw Object.assign(new Error('Dispute changed; refresh and try again'), { statusCode: 409 });
        await tx.auditLog.create({
          data: {
            actorRole: 'admin',
            actorName: user.fullName || 'Admin',
            action: 'UPDATE_DISPUTE_STATUS',
            entityType: 'Dispute',
            entityId: dispute.id,
            businessId: dispute.order.businessId,
            description: `Dispute #${dispute.disputeNumber} status changed from ${dispute.status} to ${status}.`,
          },
        });
        return tx.dispute.findUnique({ where: { id: dispute.id }, include: disputeInclude });
      });
      await invalidateDisputeCaches();
      realtimeEmitter.emit('change', { type: 'DISPUTE_STATUS_UPDATED', disputeId: updated.id });
      res.status(200).json({ success: true, dispute: formatDispute(updated) });
    } catch (error: any) {
      const status = error.statusCode || 500;
      if (status === 500) console.error('[Update Dispute Status Error]', error);
      res.status(status).json({ success: false, error: error.message || 'Failed to update dispute status' });
    }
  }
);

/**
 * PATCH /api/disputes/:id/resolve
 * Admin resolves a case after review. Decisions have separate, explicit effects.
 */
disputeRouter.patch(
  '/:id/resolve',
  requireAuth,
  requireRole('admin'),
  validateBody(ResolveDisputeSchema),
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const user = req.user!;
      const { resolutionDecision, resolutionNote } = req.body;
      const updated = await prisma.$transaction(async (tx: any) => {
        const dispute = await tx.dispute.findUnique({
          where: { id: req.params.id },
          include: { order: { include: { commissionEscrow: true, items: true } } },
        });
        if (!dispute) throw Object.assign(new Error('Dispute not found'), { statusCode: 404 });
        if (dispute.status !== 'UNDER_REVIEW') {
          throw Object.assign(new Error('Move the dispute to Under review before resolving it'), { statusCode: 409 });
        }

        const order = dispute.order;
        if (resolutionDecision === 'release_agent_commission') {
          if (!dispute.previousOrderStatus || ['CANCELLED', 'CANCELLED_OUT_OF_STOCK'].includes(dispute.previousOrderStatus)) {
            throw Object.assign(new Error('The saved order history does not support a safe commission release decision'), { statusCode: 409 });
          }
          if (!order.commissionEscrow || order.commissionEscrow.status === 'FORFEITED') {
            throw Object.assign(new Error('No releasable commission escrow exists for this order'), { statusCode: 409 });
          }
          await tx.order.update({
            where: { id: order.id },
            data: {
              status: 'DELIVERED',
              ...(dispute.previousOrderStatus === 'DELIVERED' ? {} : { deliveredAt: new Date() }),
            },
          });
          if (order.commissionEscrow.status === 'PENDING_ESCROW') {
            const commissionAmount = Number(order.commissionEscrow.amount);
            await tx.commissionEscrow.update({
              where: { id: order.commissionEscrow.id },
              data: { status: 'ELIGIBLE', eligibleAt: new Date() },
            });
            await tx.salesPartner.update({
              where: { id: order.salesPartnerId },
              data: {
                totalAttributedSales: { increment: order.subtotalAmount },
                eligibleCommissions: { increment: commissionAmount },
                pendingCommissions: { decrement: commissionAmount },
              },
            });
          }
          await tx.platformFeeLedger.updateMany({ where: { orderId: order.id }, data: { status: 'secured' } });
        } else if (resolutionDecision === 'cancel_order') {
          if (!dispute.previousOrderStatus || ['DELIVERED', 'DISPATCHED', 'CANCELLED', 'CANCELLED_OUT_OF_STOCK'].includes(dispute.previousOrderStatus)) {
            throw Object.assign(new Error('This order state cannot safely be cancelled by arbitration'), { statusCode: 409 });
          }
          if (order.commissionEscrow && order.commissionEscrow.status !== 'PENDING_ESCROW') {
            throw Object.assign(new Error('Commission escrow has already advanced; cancellation needs a separate finance review'), { statusCode: 409 });
          }
          await tx.order.update({ where: { id: order.id }, data: { status: 'CANCELLED' } });
          for (const item of order.items) {
            await tx.product.update({
              where: { id: item.productId },
              data: { stock: { increment: item.quantity } },
            });
            if (item.variantId) {
              await tx.productVariant.update({
                where: { id: item.variantId },
                data: { stock: { increment: item.quantity } },
              });
            }
          }
          if (order.commissionEscrow && order.commissionEscrow.status !== 'FORFEITED') {
            await tx.commissionEscrow.update({
              where: { id: order.commissionEscrow.id },
              data: { status: 'FORFEITED' },
            });
            await tx.salesPartner.update({
              where: { id: order.salesPartnerId },
              data: { pendingCommissions: { decrement: Number(order.commissionEscrow.amount) } },
            });
            await WalletService.releaseCommission(order.id, tx);
          }
          await tx.platformFeeLedger.updateMany({ where: { orderId: order.id }, data: { status: 'reversed' } });
        } else if (resolutionDecision === 'dismissed') {
          if (dispute.previousOrderStatus) {
            await tx.order.update({
              where: { id: order.id },
              data: { status: dispute.previousOrderStatus },
            });
          }
        }

        const finalStatus = resolutionDecision === 'dismissed' ? 'DISMISSED' : 'RESOLVED';
        const result = await tx.dispute.updateMany({
          where: { id: dispute.id, status: 'UNDER_REVIEW' },
          data: {
            status: finalStatus,
            resolution: `${resolutionDecision}: ${resolutionNote}`,
            resolutionDecision,
            resolutionNote,
            resolvedAt: new Date(),
            resolvedBy: user.fullName || 'Compliance Admin',
          },
        });
        if (result.count !== 1) throw Object.assign(new Error('Dispute changed; refresh and try again'), { statusCode: 409 });

        const extraNote = resolutionDecision === 'refund_instruction_only'
          ? ' No refund was issued automatically; the note records an instruction only.'
          : '';
        await tx.auditLog.create({
          data: {
            actorRole: 'admin',
            actorName: user.fullName || 'Admin',
            action: 'RESOLVE_DISPUTE',
            entityType: 'Dispute',
            entityId: dispute.id,
            businessId: order.businessId,
            description: `Dispute #${dispute.disputeNumber} resolved. Decision: ${resolutionDecision}. Note: ${resolutionNote}.${extraNote}`,
          },
        });
        return tx.dispute.findUnique({ where: { id: dispute.id }, include: disputeInclude });
      });

      await invalidateDisputeCaches();
      realtimeEmitter.emit('change', { type: 'DISPUTE_RESOLVED', disputeId: updated.id, orderId: updated.orderId });
      res.status(200).json({ success: true, dispute: formatDispute(updated) });
    } catch (error: any) {
      const status = error.statusCode || 500;
      if (status === 500) console.error('[Resolve Dispute Error]', error);
      res.status(status).json({ success: false, error: error.message || 'Failed to resolve dispute' });
    }
  }
);
