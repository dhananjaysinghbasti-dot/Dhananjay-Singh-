import { and, count, desc, eq, gte } from 'drizzle-orm';
import { db } from './index.ts';
import { generatedQrs, qrTemplates, scanHistory, users } from './schema.ts';

const DEFAULT_TEMPLATES = [
  {
    name: 'Executive Obsidian',
    category: 'business',
    fgColor: '#0F172A',
    bgColor: '#FFFFFF',
    description: 'High-contrast slate black on pure matte white for corporate cards and standees.',
    isPremium: false,
    isActive: true,
  },
  {
    name: 'Merchant UPI Cobalt',
    category: 'upi',
    fgColor: '#0369A1',
    bgColor: '#F8FAFC',
    description: 'Precision cobalt optical module optimized for fast UPI counter scanning.',
    isPremium: false,
    isActive: true,
  },
  {
    name: 'Bistro Warm Espresso',
    category: 'business',
    fgColor: '#451A03',
    bgColor: '#FFFBEB',
    description: 'Warm espresso ink on parchment stock crafted for restaurant table menus.',
    isPremium: true,
    isActive: true,
  },
  {
    name: 'Emerald Retail Tag',
    category: 'retail',
    fgColor: '#064E3B',
    bgColor: '#ECFDF5',
    description: 'Crisp forest contrast built for product packaging and warranty tags.',
    isPremium: false,
    isActive: true,
  },
  {
    name: 'Midnight Velvet Pro',
    category: 'social',
    fgColor: '#F8FAFC',
    bgColor: '#0F172A',
    description: 'Inverted high-legibility light modules for dark digital displays.',
    isPremium: true,
    isActive: true,
  },
  {
    name: 'Crimson Promo Drop',
    category: 'retail',
    fgColor: '#881337',
    bgColor: '#FFF1F2',
    description: 'Editorial rose-crimson framing designed for promotional campaigns and flyers.',
    isPremium: true,
    isActive: true,
  },
];

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName?: string,
  photoUrl?: string
) {
  try {
    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    if (existing.length > 0) {
      const updated = await db
        .update(users)
        .set({
          email,
          displayName: displayName || existing[0].displayName,
          photoUrl: photoUrl ?? existing[0].photoUrl,
          lastActiveAt: new Date(),
        })
        .where(eq(users.uid, uid))
        .returning();
      return updated[0];
    }

    const adminCountResult = await db
      .select({ value: count() })
      .from(users)
      .where(eq(users.role, 'admin'));
    const hasAdmins = Number(adminCountResult[0]?.value ?? 0) > 0;
    const isDesignatedAdmin =
      email.toLowerCase() === 'dhananjaysinghbasti@gmail.com' || !hasAdmins;

    const inserted = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName: displayName || email.split('@')[0] || 'QR Pro User',
        photoUrl: photoUrl || null,
        role: isDesignatedAdmin ? 'admin' : 'user',
        plan: isDesignatedAdmin ? 'business' : 'free',
        language: 'en',
        isActive: true,
        lastActiveAt: new Date(),
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          lastActiveAt: new Date(),
        },
      })
      .returning();

    return inserted[0];
  } catch (error) {
    console.error('Database query failed in getOrCreateUser:', error);
    throw new Error('Failed to synchronize user profile.', { cause: error });
  }
}

export async function getUserByUid(uid: string) {
  try {
    const rows = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error('Database query failed in getUserByUid:', error);
    throw new Error('Failed to load user profile.', { cause: error });
  }
}

export async function updateUserProfile(
  uid: string,
  updates: { displayName?: string; language?: string; plan?: string }
) {
  try {
    const payload: Record<string, unknown> = { lastActiveAt: new Date() };
    if (typeof updates.displayName === 'string' && updates.displayName.trim()) {
      payload.displayName = updates.displayName.trim().slice(0, 80);
    }
    if (typeof updates.language === 'string' && updates.language.trim()) {
      payload.language = updates.language.trim().slice(0, 10);
    }
    if (
      typeof updates.plan === 'string' &&
      ['free', 'premium', 'business'].includes(updates.plan)
    ) {
      payload.plan = updates.plan;
    }
    const rows = await db
      .update(users)
      .set(payload)
      .where(eq(users.uid, uid))
      .returning();
    return rows[0] ?? null;
  } catch (error) {
    console.error('Database query failed in updateUserProfile:', error);
    throw new Error('Failed to update profile.', { cause: error });
  }
}

export async function getUserScans(userId: number) {
  try {
    return await db
      .select()
      .from(scanHistory)
      .where(eq(scanHistory.userId, userId))
      .orderBy(desc(scanHistory.createdAt))
      .limit(200);
  } catch (error) {
    console.error('Database query failed in getUserScans:', error);
    throw new Error('Failed to load scan history.', { cause: error });
  }
}

export async function createUserScan(
  userId: number,
  scan: {
    rawValue: string;
    format: string;
    category: string;
    securityStatus: string;
    securityNotes: string;
    source: string;
  }
) {
  try {
    const rows = await db
      .insert(scanHistory)
      .values({
        userId,
        rawValue: scan.rawValue.slice(0, 4000),
        format: scan.format.slice(0, 40),
        category: scan.category.slice(0, 40),
        securityStatus: scan.securityStatus.slice(0, 20),
        securityNotes: scan.securityNotes.slice(0, 500),
        source: scan.source.slice(0, 20),
      })
      .returning();
    await db
      .update(users)
      .set({ lastActiveAt: new Date() })
      .where(eq(users.id, userId));
    return rows[0];
  } catch (error) {
    console.error('Database query failed in createUserScan:', error);
    throw new Error('Failed to save scan record.', { cause: error });
  }
}

export async function deleteUserScan(userId: number, scanId: number) {
  try {
    const rows = await db
      .delete(scanHistory)
      .where(and(eq(scanHistory.id, scanId), eq(scanHistory.userId, userId)))
      .returning();
    return rows[0] ?? null;
  } catch (error) {
    console.error('Database query failed in deleteUserScan:', error);
    throw new Error('Failed to delete scan record.', { cause: error });
  }
}

export async function clearUserScans(userId: number) {
  try {
    await db.delete(scanHistory).where(eq(scanHistory.userId, userId));
    return true;
  } catch (error) {
    console.error('Database query failed in clearUserScans:', error);
    throw new Error('Failed to clear scan history.', { cause: error });
  }
}

export async function getUserGeneratedQrs(userId: number) {
  try {
    return await db
      .select()
      .from(generatedQrs)
      .where(eq(generatedQrs.userId, userId))
      .orderBy(desc(generatedQrs.createdAt))
      .limit(200);
  } catch (error) {
    console.error('Database query failed in getUserGeneratedQrs:', error);
    throw new Error('Failed to load generated QR codes.', { cause: error });
  }
}

export async function createGeneratedQr(
  userId: number,
  qr: {
    title: string;
    qrType: string;
    payload: string;
    fgColor: string;
    bgColor: string;
    hasLogo: boolean;
    resolution: number;
    downloadFormat: string;
  }
) {
  try {
    const rows = await db
      .insert(generatedQrs)
      .values({
        userId,
        title: qr.title.slice(0, 120),
        qrType: qr.qrType.slice(0, 40),
        payload: qr.payload.slice(0, 4000),
        fgColor: qr.fgColor.slice(0, 20),
        bgColor: qr.bgColor.slice(0, 20),
        hasLogo: Boolean(qr.hasLogo),
        resolution: Math.min(Math.max(Number(qr.resolution) || 1024, 256), 4096),
        downloadFormat: qr.downloadFormat.slice(0, 12),
      })
      .returning();
    await db
      .update(users)
      .set({ lastActiveAt: new Date() })
      .where(eq(users.id, userId));
    return rows[0];
  } catch (error) {
    console.error('Database query failed in createGeneratedQr:', error);
    throw new Error('Failed to save generated QR code.', { cause: error });
  }
}

export async function deleteGeneratedQr(userId: number, qrId: number) {
  try {
    const rows = await db
      .delete(generatedQrs)
      .where(and(eq(generatedQrs.id, qrId), eq(generatedQrs.userId, userId)))
      .returning();
    return rows[0] ?? null;
  } catch (error) {
    console.error('Database query failed in deleteGeneratedQr:', error);
    throw new Error('Failed to delete generated QR code.', { cause: error });
  }
}

export async function deleteAllUserAccountData(userId: number) {
  try {
    await db.delete(scanHistory).where(eq(scanHistory.userId, userId));
    await db.delete(generatedQrs).where(eq(generatedQrs.userId, userId));
    return true;
  } catch (error) {
    console.error('Database query failed in deleteAllUserAccountData:', error);
    throw new Error('Failed to delete user data.', { cause: error });
  }
}

export async function ensureTemplatesSeeded() {
  try {
    const existingCount = await db.select({ value: count() }).from(qrTemplates);
    if (Number(existingCount[0]?.value ?? 0) === 0) {
      await db.insert(qrTemplates).values(DEFAULT_TEMPLATES);
    }
  } catch (error) {
    console.error('Database query failed in ensureTemplatesSeeded:', error);
  }
}

export async function getPublicTemplates() {
  try {
    await ensureTemplatesSeeded();
    return await db
      .select()
      .from(qrTemplates)
      .where(eq(qrTemplates.isActive, true))
      .orderBy(qrTemplates.id);
  } catch (error) {
    console.error('Database query failed in getPublicTemplates:', error);
    throw new Error('Failed to load QR templates.', { cause: error });
  }
}

export async function getAdminAnalytics() {
  try {
    await ensureTemplatesSeeded();
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const [totalUsersRes, activeUsersRes, totalScansRes, totalGenRes, allScans, allGens, allUsers, allTemplates] =
      await Promise.all([
        db.select({ value: count() }).from(users),
        db.select({ value: count() }).from(users).where(gte(users.lastActiveAt, yesterday)),
        db.select({ value: count() }).from(scanHistory),
        db.select({ value: count() }).from(generatedQrs),
        db.select().from(scanHistory).orderBy(desc(scanHistory.createdAt)).limit(500),
        db.select().from(generatedQrs).orderBy(desc(generatedQrs.createdAt)).limit(500),
        db.select().from(users).orderBy(desc(users.createdAt)).limit(200),
        db.select().from(qrTemplates).orderBy(qrTemplates.id),
      ]);

    const scanCategoryMap: Record<string, number> = {};
    const securityMap: Record<string, number> = { safe: 0, warning: 0, danger: 0 };
    for (const s of allScans) {
      scanCategoryMap[s.category] = (scanCategoryMap[s.category] || 0) + 1;
      securityMap[s.securityStatus] = (securityMap[s.securityStatus] || 0) + 1;
    }

    const genTypeMap: Record<string, number> = {};
    for (const g of allGens) {
      genTypeMap[g.qrType] = (genTypeMap[g.qrType] || 0) + 1;
    }

    const days: Array<{ label: string; scans: number; generations: number }> = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      const dayScans = allScans.filter(
        (s) => new Date(s.createdAt).toISOString().slice(0, 10) === key
      ).length;
      const dayGens = allGens.filter(
        (g) => new Date(g.createdAt).toISOString().slice(0, 10) === key
      ).length;
      days.push({ label, scans: dayScans, generations: dayGens });
    }

    return {
      metrics: {
        totalUsers: Number(totalUsersRes[0]?.value ?? 0),
        dailyActiveUsers: Number(activeUsersRes[0]?.value ?? 0),
        totalScans: Number(totalScansRes[0]?.value ?? 0),
        totalGenerations: Number(totalGenRes[0]?.value ?? 0),
      },
      scanCategories: Object.entries(scanCategoryMap).map(([name, value]) => ({ name, value })),
      generationTypes: Object.entries(genTypeMap).map(([name, value]) => ({ name, value })),
      securityBreakdown: securityMap,
      dailyTrend: days,
      users: allUsers,
      templates: allTemplates,
    };
  } catch (error) {
    console.error('Database query failed in getAdminAnalytics:', error);
    throw new Error('Failed to load admin analytics.', { cause: error });
  }
}

export async function adminUpdateUser(
  targetUserId: number,
  updates: { role?: string; plan?: string; isActive?: boolean }
) {
  try {
    const payload: Record<string, unknown> = {};
    if (updates.role && ['user', 'admin'].includes(updates.role)) {
      payload.role = updates.role;
    }
    if (updates.plan && ['free', 'premium', 'business'].includes(updates.plan)) {
      payload.plan = updates.plan;
    }
    if (typeof updates.isActive === 'boolean') {
      payload.isActive = updates.isActive;
    }
    const rows = await db
      .update(users)
      .set(payload)
      .where(eq(users.id, targetUserId))
      .returning();
    return rows[0] ?? null;
  } catch (error) {
    console.error('Database query failed in adminUpdateUser:', error);
    throw new Error('Failed to update user account.', { cause: error });
  }
}

export async function adminCreateTemplate(tpl: {
  name: string;
  category: string;
  fgColor: string;
  bgColor: string;
  description: string;
  isPremium: boolean;
}) {
  try {
    const rows = await db
      .insert(qrTemplates)
      .values({
        name: tpl.name.slice(0, 80),
        category: tpl.category.slice(0, 30),
        fgColor: tpl.fgColor.slice(0, 20),
        bgColor: tpl.bgColor.slice(0, 20),
        description: tpl.description.slice(0, 240),
        isPremium: Boolean(tpl.isPremium),
        isActive: true,
      })
      .returning();
    return rows[0];
  } catch (error) {
    console.error('Database query failed in adminCreateTemplate:', error);
    throw new Error('Failed to create template.', { cause: error });
  }
}

export async function adminUpdateTemplate(
  id: number,
  updates: { isActive?: boolean; isPremium?: boolean }
) {
  try {
    const payload: Record<string, unknown> = {};
    if (typeof updates.isActive === 'boolean') payload.isActive = updates.isActive;
    if (typeof updates.isPremium === 'boolean') payload.isPremium = updates.isPremium;
    const rows = await db
      .update(qrTemplates)
      .set(payload)
      .where(eq(qrTemplates.id, id))
      .returning();
    return rows[0] ?? null;
  } catch (error) {
    console.error('Database query failed in adminUpdateTemplate:', error);
    throw new Error('Failed to update template.', { cause: error });
  }
}

export async function adminDeleteTemplate(id: number) {
  try {
    const rows = await db.delete(qrTemplates).where(eq(qrTemplates.id, id)).returning();
    return rows[0] ?? null;
  } catch (error) {
    console.error('Database query failed in adminDeleteTemplate:', error);
    throw new Error('Failed to delete template.', { cause: error });
  }
}
