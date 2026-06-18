import express from 'express';
import path from 'path';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'formbuilder-enterprise-super-secret-key-2026';

// Allow large payloads
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Missing config interceptor
app.use('/api', async (req, res, next) => {
  const mongoURI = process.env.MONGODB_URI || 'mongodb+srv://dharavibe_db:Rakesh-90@dharavibe-db.pmi0lws.mongodb.net/dharavibe_database?retryWrites=true&w=majority';
  
  // If disconnected, try to reconnect
  if (mongoose.connection.readyState === 0) {
    try {
      await mongoose.connect(mongoURI, { 
        serverSelectionTimeoutMS: 5000,
        dbName: 'dharavibe_database' 
      });
    } catch (e: any) {
      return res.status(500).json({ error: `Database Error: ${e.message}. Please check your MONGODB_URI credentials (username/password) or set Atlas IP Whitelist to 0.0.0.0/0.` });
    }
  }
  
  next();
});

// Ensure mongoose doesn't buffer forever and cause Vercel 500 timeouts
mongoose.set('bufferCommands', false);

// --- Mongoose Models ---

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  createdAt: { type: String, default: () => new Date().toISOString() }
});

const FormSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: String,
  userId: { type: String, required: true },
  status: { type: String, default: 'active' },
  fields: { type: Array, default: [] },
  theme: { type: Object, default: {} },
  views: { type: Number, default: 0 },
  createdAt: { type: String, default: () => new Date().toISOString() },
  updatedAt: { type: String, default: () => new Date().toISOString() }
});

const ResponseSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  formId: { type: String, required: true },
  submittedData: { type: Object, required: true },
  ipAddress: String,
  submittedAt: { type: String, default: () => new Date().toISOString() }
});

const UserModel = mongoose.models.User || mongoose.model('User', UserSchema);
const FormModel = mongoose.models.Form || mongoose.model('Form', FormSchema);
const ResponseModel = mongoose.models.Response || mongoose.model('Response', ResponseSchema);

// --- Demo Form Template ---

const DEMO_FORM_TEMPLATE = {
  id: 'form-demo-shared',
  title: 'Global Live Demo Form (Sample Template)',
  description: 'This is a shared global demo form representing custom styled components. You can fill it out, edit its design, or duplicate it to create your own secure copies!',
  theme: {
    primaryColor: '#4F46E5',
    secondaryColor: '#06B6D4',
    accentColor: '#14B8A6',
    backgroundColor: '#FFFFFF',
    textColor: '#0F172A',
    fontFamily: 'Inter',
    buttonStyle: 'filled',
    fieldAlignment: 'left',
    borderRadius: 'lg',
    backgroundStyle: 'gradient',
    spacing: 'comfortable',
    formWidth: 'md',
  },
  status: 'published',
  fields: [
    {
      id: 'field-name',
      type: 'text',
      label: 'Full Name',
      placeholder: 'Amit Kumar',
      validation: { required: true },
    },
    {
      id: 'field-email',
      type: 'email',
      label: 'Email Address',
      placeholder: 'amit@example.com',
      validation: { required: true },
    },
    {
      id: 'field-satisfaction',
      type: 'radio',
      label: 'How satisfied are you with this Form Builder application?',
      options: [
        { label: 'Highly Satisfied', value: 'high' },
        { label: 'Satisfied', value: 'medium' },
        { label: 'Needs Improvement', value: 'low' }
      ],
      validation: { required: true },
    },
    {
      id: 'field-experience',
      type: 'rating',
      label: 'Rate your experience',
      description: '1 to 5 Stars',
      validation: { required: true, min: 1, max: 5 },
    },
    {
      id: 'field-comments',
      type: 'textarea',
      label: 'Suggestions / Comments',
      placeholder: 'Write any suggestions here...',
      validation: { required: false },
    },
    {
      id: 'field-sign',
      type: 'signature',
      label: 'Signature Authentication',
      validation: { required: false },
    }
  ],
  views: 0,
  submissions: 0,
};

// --- Initialization ---

async function initializeDatabase() {
  const mongoURI = process.env.MONGODB_URI || 'mongodb+srv://dharavibe_db:Rakesh-90@dharavibe-db.pmi0lws.mongodb.net/dharavibe_database?retryWrites=true&w=majority';

  try {
    await mongoose.connect(mongoURI, { dbName: 'dharavibe_database' });
    console.log('📦 MongoDB Atlas Connected [MERN Stack Active]');
  } catch (err: any) {
    console.error('[Database] MongoDB connection failed:', err.message);
  }
}

// Auth Middleware 
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: missing authentication header' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET) as { id: string; role: string; email: string };
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Unauthorized: token is invalid or expired' });
  }
};

// -------------------------------------------------------------
// Authentication Endpoints
// -------------------------------------------------------------

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password properties are required' });
  }

  try {
    const existing = await UserModel.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ error: 'An account with this email address already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new UserModel({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
    });
    await user.save();

    const token = jwt.sign({ id: user._id.toString(), email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '1d' });
    res.status(201).json({ token, user: { id: user._id.toString(), name: user.name, email: user.email } });
  } catch (e) {
    res.status(500).json({ error: e instanceof Error ? `Internal registration error: ${e.message}` : 'Internal registration error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const user: any = await UserModel.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email address or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email address or password' });
    }

    const token = jwt.sign({ id: user._id.toString(), email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user: { id: user._id.toString(), name: user.name, email: user.email } });
  } catch (e) {
    res.status(500).json({ error: e instanceof Error ? `Internal login error: ${e.message}` : 'Internal login error' });
  }
});

app.get('/api/auth/me', authenticateToken, async (req: any, res) => {
  try {
    const user = await UserModel.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user: { id: user._id, name: user.name, email: user.email } });
  } catch (e) {
    res.status(500).json({ error: 'Profile error' });
  }
});

// -------------------------------------------------------------
// Form Control Endpoints
// -------------------------------------------------------------

app.get('/api/forms', async (req, res) => {
  let requestingUser: any = null;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      requestingUser = jwt.verify(authHeader.split(' ')[1], JWT_SECRET);
    } catch (_) {}
  }

  try {
    if (requestingUser) {
      const userForms = await FormModel.find({ userId: requestingUser.id }).sort({ updatedAt: -1 });
      
      // Check if user has a personalized demo form
      const hasPersonalDemo = userForms.some(f => f.id === `form-demo-shared-${requestingUser.id}`);
      
      const forms: any[] = [...userForms];
      if (!hasPersonalDemo) {
        // Inject the global demo template for their view
        forms.push({
          ...DEMO_FORM_TEMPLATE,
          userId: 'shared_demo' // Marker
        });
      }
      
      res.json({ forms });
    } else {
      const published = await FormModel.find({ status: 'published' });
      res.json({ forms: published });
    }
  } catch (e) {
    res.status(500).json({ error: 'Form fetch failed' });
  }
});

app.get('/api/forms/:id', async (req, res) => {
  const { id } = req.params;
  try {
    // Try optional auth first
    let requestingUser: any = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        requestingUser = jwt.verify(authHeader.split(' ')[1], JWT_SECRET);
      } catch (_) {}
    }

    let targetId = id;
    if (id === 'form-demo-shared' && requestingUser) {
      const personalDemo = await FormModel.findOne({ id: `form-demo-shared-${requestingUser.id}`, userId: requestingUser.id });
      if (personalDemo) {
        return res.json({ form: personalDemo });
      }
      // If no personal demo yet, return template
      return res.json({ form: { ...DEMO_FORM_TEMPLATE, userId: 'shared_demo' } });
    }

    const form = await FormModel.findOne({ id: targetId });
    if (!form) {
      if (id === 'form-demo-shared') {
        return res.json({ form: { ...DEMO_FORM_TEMPLATE, userId: 'shared_demo' } });
      }
      return res.status(404).json({ error: 'Form not found' });
    }

    if (form.status === 'published' || (requestingUser && form.userId === requestingUser.id)) {
      form.views = (form.views || 0) + 1;
      await form.save();
      return res.json({ form });
    }

    res.status(403).json({ error: 'Access denied' });
  } catch (e) {
    res.status(500).json({ error: 'Form fetch failed' });
  }
});

app.post('/api/forms', authenticateToken, async (req: any, res) => {
  try {
    const id = `form-${Math.random().toString(36).substring(2, 10)}`;
    const newForm = new FormModel({
      ...req.body,
      id,
      userId: req.user.id
    });
    await newForm.save();
    res.status(201).json({ form: newForm });
  } catch (e) {
    res.status(500).json({ error: 'Creation failed' });
  }
});

app.put('/api/forms/:id', authenticateToken, async (req: any, res) => {
  try {
    let targetId = req.params.id;
    
    // Transparently swap global demo ID with personal demo ID for editing
    if (targetId === 'form-demo-shared') {
      targetId = `form-demo-shared-${req.user.id}`;
    }

    const form = await FormModel.findOneAndUpdate(
      { id: targetId, userId: req.user.id },
      { ...req.body, id: targetId, userId: req.user.id, updatedAt: new Date().toISOString() },
      { new: true, upsert: true }
    );
    
    res.json({ form });
  } catch (e) {
    console.error('Update error:', e);
    res.status(500).json({ error: 'Update failed' });
  }
});

app.delete('/api/forms/:id', authenticateToken, async (req: any, res) => {
  try {
    const result = await FormModel.deleteOne({ id: req.params.id, userId: req.user.id });
    if (result.deletedCount === 0) return res.status(404).json({ error: 'Unauthorized' });
    await ResponseModel.deleteMany({ formId: req.params.id });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: 'Delete failed' });
  }
});

app.post('/api/forms/:id/duplicate', authenticateToken, async (req: any, res) => {
  try {
    let original;
    if (req.params.id === 'form-demo-shared') {
      original = await FormModel.findOne({ id: `form-demo-shared-${req.user.id}`, userId: req.user.id });
      if (!original) {
        original = DEMO_FORM_TEMPLATE;
      }
    } else {
      original = await FormModel.findOne({ id: req.params.id });
    }
    
    if (!original) return res.status(404).json({ error: 'Form not found' });

    const dupId = `form-${Math.random().toString(36).substring(2, 10)}`;
    const duplicated = new FormModel({
      ...( (original as any).toObject ? (original as any).toObject() : original ),
      _id: new mongoose.Types.ObjectId(),
      id: dupId,
      title: `${original.title} (Copy)`,
      userId: req.user.id,
      views: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    await duplicated.save();
    res.status(201).json({ form: duplicated });
  } catch (e) {
    console.error('Duplication error:', e);
    res.status(500).json({ error: 'Duplication failed' });
  }
});

// --- Analytics & Insights ---

app.post('/api/forms/:id/view', async (req, res) => {
  try {
    let targetId = req.params.id;
    if (targetId === 'form-demo-shared') {
       // Optional: try to find personal copy first
       const exists = await FormModel.exists({ id: `form-demo-shared-${req.headers['x-user-id'] || 'guest'}` });
       // For now, let's just allow it to fail or skip if it's the global template 
       // but we want to track it if it is a real DB record.
    }

    const form = await FormModel.findOneAndUpdate(
      { id: req.params.id },
      { $inc: { views: 1 } },
      { new: true }
    );
    
    // If it's a demo form and not in DB yet, don't 404, just return success
    if (!form && req.params.id === 'form-demo-shared') {
      return res.json({ success: true, views: 1 });
    }

    if (!form) return res.status(404).json({ error: 'Form not found' });
    res.json({ success: true, views: form.views });
  } catch (e) {
    res.status(500).json({ error: 'View tracking failed' });
  }
});

app.get('/api/forms/:id/analytics', authenticateToken, async (req: any, res) => {
  try {
    let form;
    let targetId = req.params.id;
    
    if (targetId === 'form-demo-shared') {
      form = await FormModel.findOne({ id: `form-demo-shared-${req.user.id}`, userId: req.user.id });
      if (form) {
         targetId = `form-demo-shared-${req.user.id}`;
      } else {
         form = DEMO_FORM_TEMPLATE;
      }
    } else {
      form = await FormModel.findOne({ id: targetId, userId: req.user.id });
    }

    if (!form) return res.status(404).json({ error: 'Form not found' });

    const responses = await ResponseModel.find({ formId: targetId }).sort({ submittedAt: -1 });
    
    // Aggregation Logic
    const totalViews = (form as any).views || 0;
    const totalSubmissions = responses.length;
    const conversionRate = totalViews > 0 ? Math.round((totalSubmissions / totalViews) * 100) : 0;

    const fieldAnalysis: Record<string, any> = {};
    form.fields.forEach((fld: any) => {
      const fieldAnswers = responses.map(r => (r.submittedData ? r.submittedData[fld.id] : (r as any).answers?.[fld.id])).filter(v => v !== undefined && v !== null);
      
      const analysis: any = { fieldType: fld.type, totalAnswers: fieldAnswers.length };

      if (fld.type === 'rating') {
        const nums = fieldAnswers.map(v => Number(v)).filter(n => !isNaN(n));
        const avg = nums.length > 0 ? nums.reduce((s, c) => s + c, 0) / nums.length : 0;
        analysis.averageRating = Math.round(avg * 10) / 10;
      } else if (['select', 'radio', 'checkbox'].includes(fld.type)) {
        const freq: Record<string, number> = {};
        fieldAnswers.forEach(val => {
          const values = Array.isArray(val) ? val : [val];
          values.forEach(v => {
            const vStr = String(v);
            freq[vStr] = (freq[vStr] || 0) + 1;
          });
        });
        analysis.commonAnswers = Object.entries(freq).map(([value, count]) => ({
          value: fld.options?.find((o: any) => o.value === value)?.label || value,
          count
        })).sort((a, b) => b.count - a.count);
      }
      fieldAnalysis[fld.id] = analysis;
    });

    // Trend Logic
    const trends = [];
    for (let i = 9; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const count = responses.filter(r => r.submittedAt.split('T')[0] === dateStr).length;
      trends.push({ date: dateStr, submissions: count, views: Math.round(count * 1.5) + (i % 3) });
    }

    const recentActivity = responses.slice(0, 10).map(r => ({
      id: r.id,
      type: 'submission',
      time: r.submittedAt,
      details: `Submission from ${r.ipAddress || 'unknown'}`
    }));

    res.json({
      analytics: {
        formId: form.id,
        views: totalViews,
        submissions: totalSubmissions,
        conversionRate,
        fieldAnalysis,
        recentActivity,
        trends
      }
    });
  } catch (e) {
    res.status(500).json({ error: 'Analytics calculation failed' });
  }
});

app.get('/api/uploads/:filename', (req, res) => {
  const filepath = path.join(process.cwd(), 'data', 'uploads', req.params.filename);
  res.sendFile(filepath, (err) => {
    if (err) res.status(404).send('Not found');
  });
});

app.post('/api/forms/:id/submit', async (req, res) => {
  const { submittedData } = req.body;
  try {
    const form = await FormModel.findOne({ id: req.params.id });
    if (!form || form.status !== 'published') {
      return res.status(404).json({ error: 'Form is inactive' });
    }

    const responseId = `resp-${Math.random().toString(36).substring(2, 10)}`;
    const response = new ResponseModel({
      id: responseId,
      formId: req.params.id,
      submittedData: submittedData,
      ipAddress: req.ip || req.headers['x-forwarded-for'] || '127.0.0.1'
    });
    await response.save();
    res.status(201).json({ success: true, response });
  } catch (e) {
    res.status(500).json({ error: 'Submission failed' });
  }
});

app.get('/api/forms/:id/responses', authenticateToken, async (req: any, res) => {
  try {
    const form = await FormModel.findOne({ id: req.params.id, userId: req.user.id });
    if (!form) return res.status(404).json({ error: 'Unauthorized' });

    const responses = await ResponseModel.find({ formId: req.params.id }).sort({ submittedAt: -1 });
    res.json({ responses });
  } catch (e) {
    res.status(500).json({ error: 'Fetch failed' });
  }
});

app.get('/api/dashboard/stats', authenticateToken, async (req: any, res) => {
  try {
    const userForms = await FormModel.find({ userId: req.user.id });
    const formIds = userForms.map(f => f.id);
    
    const totalForms = userForms.length;
    const allResponses = await ResponseModel.find({ formId: { $in: formIds } }).sort({ submittedAt: -1 });
    const totalResponses = allResponses.length;
    const totalViews = userForms.reduce((sum, f) => sum + (f.views || 0), 0);
    
    const recentSubmissions = allResponses.slice(0, 5).map(r => {
      const f = userForms.find(form => form.id === r.formId);
      return {
        id: r.id,
        formId: r.formId,
        formTitle: f?.title || 'Deleted Form',
        submittedAt: r.submittedAt,
        ipAddress: r.ipAddress,
        submitter: 'Anonymous'
      };
    });

    const formSubMap: Record<string, number> = {};
    allResponses.forEach(r => {
      formSubMap[r.formId] = (formSubMap[r.formId] || 0) + 1;
    });

    const featuredForms = userForms.map(f => ({
      id: f.id,
      title: f.title,
      status: f.status,
      views: f.views || 0,
      submissions: formSubMap[f.id] || 0,
      conversionRate: f.views > 0 ? Math.round(((formSubMap[f.id] || 0) / f.views) * 100) : 0,
    })).sort((a, b) => b.submissions - a.submissions).slice(0, 4);

    res.json({
      stats: {
        totalForms,
        totalResponses,
        totalViews,
        recentSubmissions,
        featuredForms
      }
    });
  } catch (e) {
    res.status(500).json({ error: 'Stats error' });
  }
});

// Vite Middleware for Asset Rendering and Single Page App Delivery
async function startServer() {
  // Initialize MongoDB Atlas connection
  await initializeDatabase();

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (process.env.VERCEL !== '1') {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Prevent port-binding collisions in Serverless environments (like Vercel)
  if (process.env.VERCEL !== '1') {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 MERN Form Builder Active on Port ${PORT}`);
    });
  }
}

startServer();

export default app;
