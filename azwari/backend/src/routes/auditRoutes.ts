import { Router, Response } from 'express';
import { prisma } from '../prisma.js';
import { requireAuth, AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { cacheService } from '../services/cacheService.js';

export const auditRouter = Router();

/**
 * GET /api/audit-logs
 * Returns audit logs stored in PostgreSQL database with role filtering
 */
auditRouter.get('/', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const user = req.user!;
    const rawPage = Number(req.query.page ?? 1);
    const rawPageSize = Number(req.query.pageSize ?? 10);
    const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
    const pageSize = Number.isInteger(rawPageSize) && rawPageSize > 0
      ? Math.min(rawPageSize, 50)
      : 10;
    const search = String(req.query.search ?? '').trim().slice(0, 200);
    const cacheKey = `cache:audit:${user.role}:${user.businessId || 'all'}:${page}:${pageSize}:${search}`;
    const cached = await cacheService.get(cacheKey);
    if (cached) {
      res.status(200).json(cached);
      return;
    }

    let whereClause: any = {};
    if (user.role === 'admin') {
      whereClause = {};
    } else if (user.role === 'supplier' && user.businessId) {
      whereClause = { businessId: user.businessId };
    }

    const searchClause = search
      ? {
          OR: [
            { action: { contains: search, mode: 'insensitive' as const } },
            { actorName: { contains: search, mode: 'insensitive' as const } },
            { actorRole: { contains: search, mode: 'insensitive' as const } },
            { entityType: { contains: search, mode: 'insensitive' as const } },
            { entityId: { contains: search, mode: 'insensitive' as const } },
            { description: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {};
    const where = { AND: [whereClause, searchClause] };

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        orderBy: { timestamp: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.auditLog.count({ where }),
    ]);

    const formatted = logs.map((l) => ({
      id: l.id,
      timestamp: l.timestamp.toISOString(),
      actorRole: l.actorRole as any,
      actorName: l.actorName,
      action: l.action,
      entityType: l.entityType as any,
      entityId: l.entityId,
      description: l.description,
      businessId: l.businessId || undefined,
    }));

    const responsePayload = {
      success: true,
      count: formatted.length,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
      auditLogs: formatted,
    };
    await cacheService.set(cacheKey, responsePayload, 30);
    res.status(200).json(responsePayload);
  } catch (error: any) {
    console.error('[Get Audit Logs Error]', error);
    res.status(500).json({ success: false, error: error.message || 'Failed to fetch audit logs' });
  }
});

/**
 * POST /api/audit-logs
 * Appends a new audit record to PostgreSQL
 */
auditRouter.post('/', requireAuth, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const user = req.user!;
    const { action, entityType, entityId, description, businessId } = req.body;

    if (!action || !description) {
      res.status(400).json({ success: false, error: 'action and description are required' });
      return;
    }

    const log = await prisma.auditLog.create({
      data: {
        actorRole: user.role,
        actorName: user.fullName || 'User',
        action,
        entityType: entityType || 'System',
        entityId: entityId || 'sys',
        description,
        businessId: businessId || user.businessId || null,
        timestamp: new Date(),
      },
    });

    await cacheService.delPattern('cache:audit:*');

    res.status(201).json({
      success: true,
      auditLog: {
        id: log.id,
        timestamp: log.timestamp.toISOString(),
        actorRole: log.actorRole,
        actorName: log.actorName,
        action: log.action,
        entityType: log.entityType,
        entityId: log.entityId,
        description: log.description,
      },
    });
  } catch (error: any) {
    console.error('[Record Audit Log Error]', error);
    res.status(500).json({ success: false, error: error.message });
  }
});
