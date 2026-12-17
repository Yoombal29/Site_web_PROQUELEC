const { authenticateToken } = require('../../middleware/auth');

function badRequest(res, message) {
  return res.status(400).json({ error: message });
}

function asTrimmedString(value, fallback = '') {
  if (value === null || value === undefined) return fallback;
  return String(value).trim();
}

function normalizeCategoryId(value) {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  if (!Number.isInteger(n)) return undefined; // invalid
  return n;
}

function normalizePublishedAt(value) {
  if (value === null || value === undefined || value === '') return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return undefined; // invalid
  return d.toISOString();
}

function normalizeCoverImageUrl(value) {
  if (value === null || value === undefined || value === '') return null;
  return String(value).trim();
}

function sqlError(res, err, context) {
  console.error(`[blog] ${context}:`, err.message);
  if (err.code === '23505') return res.status(409).json({ error: 'Un article avec ce slug existe déjà.' });
  if (err.code === '23503') return res.status(409).json({ error: 'Catégorie invalide ou catégorie utilisée par un article.' });
  if (err.code === '22P02') return res.status(400).json({ error: 'Identifiant invalide.' });
  return res.status(500).json({ error: err.message || 'Request failed' });
}

const BLOG_CATEGORIES_SQL = 'SELECT * FROM public.blog_categories ORDER BY name ASC';

function mountBlogRoutes(app, pool) {
  // --- Public: posts ---
  app.get('/api/blog-posts', async (req, res) => {
    try {
      const result = await pool.query(`
        SELECT p.*,
               CASE WHEN c.id IS NULL THEN NULL ELSE json_build_object('name', c.name) END AS blog_categories
        FROM public.blog_posts p
        LEFT JOIN public.blog_categories c ON p.category_id = c.id
        WHERE p.published_at IS NOT NULL
          AND p.published_at <= NOW()
        ORDER BY p.published_at DESC
      `);
      res.json(result.rows);
    } catch (err) {
      sqlError(res, err, 'GET /api/blog-posts');
    }
  });

  app.get('/api/blog-posts/:slug', async (req, res) => {
    try {
      const result = await pool.query(`
        SELECT p.*,
               CASE WHEN c.id IS NULL THEN NULL ELSE json_build_object('name', c.name) END AS blog_categories
        FROM public.blog_posts p
        LEFT JOIN public.blog_categories c ON p.category_id = c.id
        WHERE p.slug = $1
          AND p.published_at IS NOT NULL
          AND p.published_at <= NOW()
        LIMIT 1
      `, [req.params.slug]);
      if (!result.rows[0]) return res.status(404).json({ error: 'Post not found' });
      res.json(result.rows[0]);
    } catch (err) {
      sqlError(res, err, 'GET /api/blog-posts/:slug');
    }
  });

  // --- Public: categories ---
  app.get('/api/blog-categories', async (req, res) => {
    try {
      const result = await pool.query(BLOG_CATEGORIES_SQL);
      res.json(result.rows);
    } catch (err) {
      sqlError(res, err, 'GET /api/blog-categories');
    }
  });

  // --- Admin: posts ---
  app.get('/api/admin/blog-posts', authenticateToken, async (req, res) => {
    try {
      const result = await pool.query(`
        SELECT p.*,
               CASE WHEN c.id IS NULL THEN NULL ELSE json_build_object('name', c.name) END AS blog_categories
        FROM public.blog_posts p
        LEFT JOIN public.blog_categories c ON p.category_id = c.id
        ORDER BY p.created_at DESC NULLS LAST
      `);
      res.json(result.rows);
    } catch (err) {
      sqlError(res, err, 'GET /api/admin/blog-posts');
    }
  });

  app.post('/api/blog-posts', authenticateToken, async (req, res) => {
    try {
      const body = req.body || {};
      const title = asTrimmedString(body.title);
      const slug = asTrimmedString(body.slug);
      const content = body.content === null || body.content === undefined ? '' : String(body.content);
      if (!title) return badRequest(res, 'Le titre est requis.');
      if (!slug) return badRequest(res, 'Le slug est requis.');
      if (body.content !== null && body.content !== undefined && typeof body.content !== 'string') {
        return badRequest(res, 'Le contenu doit être une chaîne de texte.');
      }

      if (body.content && body.content !== '') {
        try {
          JSON.parse(body.content);
        } catch (parseError) {
          return badRequest(res, 'Le contenu doit être une chaîne de texte JSON valide.');
        }
      }

      const categoryId = normalizeCategoryId(body.category_id);
      if (categoryId === undefined) return badRequest(res, 'category_id doit être un entier ou null.');
      const publishedAt = normalizePublishedAt(body.published_at);
      if (publishedAt === undefined) return badRequest(res, 'published_at doit être une date valide ou null.');

      const excerpt = body.excerpt === null || body.excerpt === undefined || body.excerpt === '' ? null : String(body.excerpt);
      const coverImageUrl = normalizeCoverImageUrl(body.cover_image_url);
      const authorId = req.user && req.user.id ? req.user.id : null;

      const result = await pool.query(`
        INSERT INTO public.blog_posts (
          title, slug, content, excerpt, cover_image_url, category_id, published_at, author_id, created_at, updated_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
        RETURNING *
      `, [title, slug, content, excerpt, coverImageUrl, categoryId, publishedAt, authorId]);

      res.status(201).json(result.rows[0]);
    } catch (err) {
      sqlError(res, err, 'POST /api/blog-posts');
    }
  });

  app.put('/api/blog-posts/:id', authenticateToken, async (req, res) => {
    try {
      const id = req.params.id;
      const current = await pool.query('SELECT * FROM public.blog_posts WHERE id = $1', [id]);
      if (!current.rows[0]) return res.status(404).json({ error: 'Article introuvable.' });
      const existing = current.rows[0];
      const body = req.body || {};

      const title = asTrimmedString(body.title === undefined ? existing.title : body.title);
      const slug = asTrimmedString(body.slug === undefined ? existing.slug : body.slug);
      const content =
        body.content === undefined
          ? (existing.content || '')
          : (body.content === null ? '' : String(body.content));
      if (!title) return badRequest(res, 'Le titre est requis.');
      if (!slug) return badRequest(res, 'Le slug est requis.');
      if (body.content !== undefined && body.content !== null && typeof body.content !== 'string') {
        return badRequest(res, 'Le contenu doit être une chaîne de texte.');
      }

      if (body.content !== undefined && body.content !== null && body.content !== '') {
        try {
          JSON.parse(body.content);
        } catch (parseError) {
          return badRequest(res, 'Le contenu doit être une chaîne de texte JSON valide.');
        }
      }

      const categoryId =
        body.category_id === undefined ? existing.category_id : normalizeCategoryId(body.category_id);
      if (categoryId === undefined) return badRequest(res, 'category_id doit être un entier ou null.');

      const publishedAt =
        body.published_at === undefined ? existing.published_at : normalizePublishedAt(body.published_at);
      if (publishedAt === undefined) return badRequest(res, 'published_at doit être une date valide ou null.');

      const excerpt =
        body.excerpt === undefined
          ? existing.excerpt
          : (body.excerpt === null || body.excerpt === '' ? null : String(body.excerpt));
      const coverImageUrl =
        body.cover_image_url === undefined ? existing.cover_image_url : normalizeCoverImageUrl(body.cover_image_url);

      const result = await pool.query(`
        UPDATE public.blog_posts
        SET title = $1,
            slug = $2,
            content = $3,
            excerpt = $4,
            cover_image_url = $5,
            category_id = $6,
            published_at = $7,
            updated_at = NOW()
        WHERE id = $8
        RETURNING *
      `, [title, slug, content, excerpt, coverImageUrl, categoryId, publishedAt, id]);

      res.json(result.rows[0]);
    } catch (err) {
      sqlError(res, err, 'PUT /api/blog-posts/:id');
    }
  });

  app.delete('/api/blog-posts/:id', authenticateToken, async (req, res) => {
    try {
      const result = await pool.query('DELETE FROM public.blog_posts WHERE id = $1 RETURNING id', [req.params.id]);
      if (!result.rows[0]) return res.status(404).json({ error: 'Article introuvable.' });
      res.json({ success: true });
    } catch (err) {
      sqlError(res, err, 'DELETE /api/blog-posts/:id');
    }
  });

  // --- Admin: categories ---
  app.post('/api/blog-categories', authenticateToken, async (req, res) => {
    try {
      const name = asTrimmedString(req.body && req.body.name);
      if (!name) return badRequest(res, 'Le nom de catégorie est requis.');
      const result = await pool.query(
        'INSERT INTO public.blog_categories (name) VALUES ($1) RETURNING *',
        [name],
      );
      res.status(201).json(result.rows[0]);
    } catch (err) {
      if (err.code === '23505') return res.status(409).json({ error: 'Catégorie déjà existante.' });
      sqlError(res, err, 'POST /api/blog-categories');
    }
  });

  app.put('/api/blog-categories/:id', authenticateToken, async (req, res) => {
    try {
      const name = asTrimmedString(req.body && req.body.name);
      if (!name) return badRequest(res, 'Le nom de catégorie est requis.');
      const result = await pool.query(
        'UPDATE public.blog_categories SET name = $1 WHERE id = $2 RETURNING *',
        [name, req.params.id],
      );
      if (!result.rows[0]) return res.status(404).json({ error: 'Catégorie introuvable.' });
      res.json(result.rows[0]);
    } catch (err) {
      if (err.code === '23505') return res.status(409).json({ error: 'Catégorie déjà existante.' });
      if (err.code === '22P02') return res.status(400).json({ error: 'Identifiant invalide.' });
      sqlError(res, err, 'PUT /api/blog-categories/:id');
    }
  });

  app.delete('/api/blog-categories/:id', authenticateToken, async (req, res) => {
    try {
      const result = await pool.query('DELETE FROM public.blog_categories WHERE id = $1 RETURNING id', [req.params.id]);
      if (!result.rows[0]) return res.status(404).json({ error: 'Catégorie introuvable.' });
      res.json({ success: true });
    } catch (err) {
      if (err.code === '22P02') return res.status(400).json({ error: 'Identifiant invalide.' });
      if (err.code === '23503') return res.status(409).json({ error: 'Catégorie utilisée par un article.' });
      sqlError(res, err, 'DELETE /api/blog-categories/:id');
    }
  });
}

module.exports = { mountBlogRoutes };
