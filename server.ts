import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import * as dotenv from 'dotenv';
import { requireAuth } from './src/middleware/auth.ts';
import type { AuthRequest } from './src/middleware/auth.ts';
import {
  adminCreateTemplate,
  adminDeleteTemplate,
  adminUpdateTemplate,
  adminUpdateUser,
  clearUserScans,
  createGeneratedQr,
  createUserScan,
  deleteAllUserAccountData,
  deleteGeneratedQr,
  deleteUserScan,
  getAdminAnalytics,
  getOrCreateUser,
  getPublicTemplates,
  getUserByUid,
  getUserGeneratedQrs,
  getUserScans,
  updateUserProfile,
} from './src/db/queries.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '1mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'qr-scanner-pro-api' });
});

// Public templates catalog
app.get('/api/templates', async (_req, res) => {
  try {
    const templates = await getPublicTemplates();
    res.json({ templates });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load templates';
    res.status(500).json({ error: message });
  }
});

// Auth sync & current profile
app.post('/api/auth/sync', requireAuth, async (req: AuthRequest, res) => {
  try {
    const decoded = req.user;
    if (!decoded?.uid) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const email = decoded.email || `${decoded.uid}@qrscanner.local`;
    const displayName =
      typeof decoded.name === 'string' ? decoded.name : undefined;
    const photoUrl =
      typeof decoded.picture === 'string' ? decoded.picture : undefined;
    const user = await getOrCreateUser(decoded.uid, email, displayName, photoUrl);
    if (!user.isActive) {
      res.status(403).json({ error: 'Account suspended by administrator.' });
      return;
    }
    res.json({ user });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Sync failed';
    res.status(500).json({ error: message });
  }
});

app.patch('/api/profile', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user?.uid;
    if (!uid) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const { displayName, language, plan } = req.body as {
      displayName?: string;
      language?: string;
      plan?: string;
    };
    const user = await updateUserProfile(uid, { displayName, language, plan });
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    res.json({ user });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Update failed';
    res.status(500).json({ error: message });
  }
});

// Scan history endpoints
app.get('/api/scans', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user?.uid;
    if (!uid) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const user = await getUserByUid(uid);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    const scans = await getUserScans(user.id);
    res.json({ scans });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load scans';
    res.status(500).json({ error: message });
  }
});

app.post('/api/scans', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user?.uid;
    if (!uid) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const user = await getUserByUid(uid);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    const { rawValue, format, category, securityStatus, securityNotes, source } =
      req.body as {
        rawValue?: string;
        format?: string;
        category?: string;
        securityStatus?: string;
        securityNotes?: string;
        source?: string;
      };
    if (!rawValue || typeof rawValue !== 'string') {
      res.status(400).json({ error: 'rawValue is required' });
      return;
    }
    const scan = await createUserScan(user.id, {
      rawValue,
      format: format || 'QR_CODE',
      category: category || 'text',
      securityStatus: securityStatus || 'safe',
      securityNotes: securityNotes || '',
      source: source || 'camera',
    });
    res.status(201).json({ scan });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to save scan';
    res.status(500).json({ error: message });
  }
});

app.delete('/api/scans/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user?.uid;
    if (!uid) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const user = await getUserByUid(uid);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    const scanId = Number(req.params.id);
    if (Number.isNaN(scanId)) {
      res.status(400).json({ error: 'Invalid scan ID' });
      return;
    }
    await deleteUserScan(user.id, scanId);
    res.json({ deleted: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete scan';
    res.status(500).json({ error: message });
  }
});

app.delete('/api/scans', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user?.uid;
    if (!uid) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const user = await getUserByUid(uid);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    await clearUserScans(user.id);
    res.json({ cleared: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to clear scans';
    res.status(500).json({ error: message });
  }
});

// Generated QRs / Downloads endpoints
app.get('/api/generated', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user?.uid;
    if (!uid) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const user = await getUserByUid(uid);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    const items = await getUserGeneratedQrs(user.id);
    res.json({ items });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load downloads';
    res.status(500).json({ error: message });
  }
});

app.post('/api/generated', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user?.uid;
    if (!uid) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const user = await getUserByUid(uid);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    const {
      title,
      qrType,
      payload,
      fgColor,
      bgColor,
      hasLogo,
      resolution,
      downloadFormat,
    } = req.body as {
      title?: string;
      qrType?: string;
      payload?: string;
      fgColor?: string;
      bgColor?: string;
      hasLogo?: boolean;
      resolution?: number;
      downloadFormat?: string;
    };
    if (!payload || typeof payload !== 'string') {
      res.status(400).json({ error: 'payload is required' });
      return;
    }
    const item = await createGeneratedQr(user.id, {
      title: title || 'Custom QR Code',
      qrType: qrType || 'url',
      payload,
      fgColor: fgColor || '#0F172A',
      bgColor: bgColor || '#FFFFFF',
      hasLogo: Boolean(hasLogo),
      resolution: resolution || 1024,
      downloadFormat: downloadFormat || 'png',
    });
    res.status(201).json({ item });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to save QR';
    res.status(500).json({ error: message });
  }
});

app.delete('/api/generated/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user?.uid;
    if (!uid) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const user = await getUserByUid(uid);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(400).json({ error: 'Invalid ID' });
      return;
    }
    await deleteGeneratedQr(user.id, id);
    res.json({ deleted: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete QR';
    res.status(500).json({ error: message });
  }
});

// Privacy: delete all user cloud records
app.delete('/api/privacy/data', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user?.uid;
    if (!uid) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const user = await getUserByUid(uid);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }
    await deleteAllUserAccountData(user.id);
    res.json({ wiped: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to wipe data';
    res.status(500).json({ error: message });
  }
});

// Admin middleware check
async function requireAdmin(req: AuthRequest, res: express.Response, next: express.NextFunction) {
  const uid = req.user?.uid;
  if (!uid) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  const user = await getUserByUid(uid);
  if (!user || user.role !== 'admin') {
    res.status(403).json({ error: 'Forbidden: Administrator role required' });
    return;
  }
  next();
}

app.get('/api/admin/analytics', requireAuth, requireAdmin, async (_req, res) => {
  try {
    const analytics = await getAdminAnalytics();
    res.json(analytics);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load analytics';
    res.status(500).json({ error: message });
  }
});

app.patch('/api/admin/users/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const targetId = Number(req.params.id);
    if (Number.isNaN(targetId)) {
      res.status(400).json({ error: 'Invalid user ID' });
      return;
    }
    const { role, plan, isActive } = req.body as {
      role?: string;
      plan?: string;
      isActive?: boolean;
    };
    const updated = await adminUpdateUser(targetId, { role, plan, isActive });
    res.json({ user: updated });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update user';
    res.status(500).json({ error: message });
  }
});

app.post('/api/admin/templates', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { name, category, fgColor, bgColor, description, isPremium } = req.body as {
      name?: string;
      category?: string;
      fgColor?: string;
      bgColor?: string;
      description?: string;
      isPremium?: boolean;
    };
    if (!name || !category || !fgColor || !bgColor) {
      res.status(400).json({ error: 'Missing required template fields' });
      return;
    }
    const template = await adminCreateTemplate({
      name,
      category,
      fgColor,
      bgColor,
      description: description || 'Custom curated QR style template.',
      isPremium: Boolean(isPremium),
    });
    res.status(201).json({ template });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create template';
    res.status(500).json({ error: message });
  }
});

app.patch('/api/admin/templates/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(400).json({ error: 'Invalid template ID' });
      return;
    }
    const { isActive, isPremium } = req.body as {
      isActive?: boolean;
      isPremium?: boolean;
    };
    const template = await adminUpdateTemplate(id, { isActive, isPremium });
    res.json({ template });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update template';
    res.status(500).json({ error: message });
  }
});

app.delete('/api/admin/templates/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(400).json({ error: 'Invalid template ID' });
      return;
    }
    await adminDeleteTemplate(id);
    res.json({ deleted: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to delete template';
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`QR SCANNER PRO server listening on port ${PORT}`);
  });
}

startServer();
