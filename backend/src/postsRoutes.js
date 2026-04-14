import { Router } from 'express';
import { db } from './firebase.js';

const router = Router();
const POSTS = 'posts';
const NOTIFICATIONS = 'notifications';
const DEFAULT_EXPIRY_HOURS = 2;

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function createNotification({ userId, type, message, postId, actor }) {
  if (!userId || userId === actor.id) return;

  await db.collection(NOTIFICATIONS).add({
    user_id: userId,
    actor_user_id: actor.id,
    actor_name: actor.name,
    type,
    message,
    post_id: postId,
    read: false,
    created_at: new Date().toISOString(),
  });
}

router.get('/', async function (req, res) {
  try {
    const snapshot = await db
      .collection(POSTS)
      .where('isActive', '==', true)
      .orderBy('created_at', 'desc')
      .get();

    const userLat = req.query.lat ? parseFloat(req.query.lat) : null;
    const userLng = req.query.lng ? parseFloat(req.query.lng) : null;

    const posts = snapshot.docs.map((doc) => {
      const data = doc.data();
      const post = { id: doc.id, ...data };

      if (userLat !== null && userLng !== null) {
        post.distanceKm = haversineKm(userLat, userLng, data.latitude, data.longitude);
      } else {
        post.distanceKm = 0;
      }

      return post;
    });

    return res.json(posts);
  } catch (error) {
    console.error('GET /posts failed:', error.message);
    return res.status(500).json({ error: 'Failed to fetch posts' });
  }
});

router.get('/nearby', async function (req, res) {
  try {
    const { since, lat, lng, radiusKm } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ error: 'lat and lng are required' });
    }

    const userLat = parseFloat(lat);
    const userLng = parseFloat(lng);
    const radius = radiusKm ? parseFloat(radiusKm) : 0.5;

    let query = db.collection(POSTS).where('isActive', '==', true);

    if (since) {
      query = query.where('created_at', '>', since);
    }

    const snapshot = await query.get();

    const nearby = snapshot.docs
      .map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          distanceKm: haversineKm(userLat, userLng, data.latitude, data.longitude),
        };
      })
      .filter((post) => post.distanceKm <= radius);

    return res.json(nearby);
  } catch (error) {
    console.error('GET /posts/nearby failed:', error.message);
    return res.status(500).json({ error: 'Failed to fetch nearby posts' });
  }
});

// GET /posts/:id — fetch a single post by Firestore document ID.
// Must be defined AFTER /nearby to avoid route shadowing.
router.get('/:id', async function (req, res) {
  try {
    const doc = await db.collection(POSTS).doc(req.params.id).get();

    if (!doc.exists) {
      return res.status(404).json({ error: 'Post not found' });
    }

    return res.json({ id: doc.id, ...doc.data(), distanceKm: 0 });
  } catch (error) {
    console.error('GET /posts/:id failed:', error.message);
    return res.status(500).json({ error: 'Failed to fetch post' });
  }
});

router.post('/', async function (req, res) {
  try {
    const {
      title,
      description,
      food_type,
      location,
      latitude,
      longitude,
      image_url,
      quantity,
      dietary_tags,
      expires_at,
    } = req.body;

    if (!title || !description || !food_type || !location || latitude == null || longitude == null) {
      return res.status(400).json({ error: 'Missing required post fields' });
    }

    const now = new Date().toISOString();
    const post = {
      user_id: req.user.sub,
      author: {
        id: req.user.sub,
        name: req.user.name,
        email: req.user.email,
        avatar: req.user.avatar || null,
        created_at: now,
      },
      title: title.trim(),
      description: description.trim(),
      food_type,
      location: location.trim(),
      latitude,
      longitude,
      image_url: image_url || '',
      quantity: quantity || '1-10 servings',
      dietary_tags: dietary_tags || [],
      expires_at: expires_at || new Date(Date.now() + DEFAULT_EXPIRY_HOURS * 60 * 60 * 1000).toISOString(),
      created_at: now,
      upvotes: 0,
      upvotedBy: [],
      comments: [],
      isActive: true,
    };

    const docRef = await db.collection(POSTS).add(post);
    return res.status(201).json({ id: docRef.id, ...post, distanceKm: 0 });
  } catch (error) {
    console.error('POST /posts failed:', error.message);
    return res.status(500).json({ error: 'Failed to create post' });
  }
});

router.post('/:id/upvote', async function (req, res) {
  try {
    const docRef = db.collection(POSTS).doc(req.params.id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const data = doc.data();
    const upvotedBy = data.upvotedBy || [];
    const userId = req.user.sub;
    const alreadyUpvoted = upvotedBy.includes(userId);

    await docRef.update({
      upvotes: alreadyUpvoted ? Math.max(0, data.upvotes - 1) : data.upvotes + 1,
      upvotedBy: alreadyUpvoted
        ? upvotedBy.filter((id) => id !== userId)
        : [...upvotedBy, userId],
    });

    if (!alreadyUpvoted && data.user_id !== req.user.sub) {
      await createNotification({
        userId: data.user_id,
        type: 'upvote',
        message: `${req.user.name} liked your post: ${data.title}`,
        postId: req.params.id,
        actor: { id: req.user.sub, name: req.user.name },
      });
    }

    return res.json({ upvoted: !alreadyUpvoted });
  } catch (error) {
    console.error('POST /posts/:id/upvote failed:', error.message);
    return res.status(500).json({ error: 'Failed to toggle upvote' });
  }
});

router.post('/:id/comments', async function (req, res) {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ error: 'Comment text is required' });
    }

    const docRef = db.collection(POSTS).doc(req.params.id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({ error: 'Post not found' });
    }

    const existingPost = doc.data();
    const existingComments = existingPost.comments || [];

    const comment = {
      id: `comment-${Date.now()}`,
      post_id: req.params.id,
      user_id: req.user.sub,
      user_name: req.user.name,
      user_avatar: req.user.avatar || null,
      text: text.trim(),
      created_at: new Date().toISOString(),
    };

    await docRef.update({ comments: [comment, ...existingComments] });

    const recipients = new Set();

    if (existingPost.user_id && existingPost.user_id !== req.user.sub) {
      recipients.add(existingPost.user_id);
    }

    for (const existingComment of existingComments) {
      if (existingComment.user_id && existingComment.user_id !== req.user.sub) {
        recipients.add(existingComment.user_id);
      }
    }

    const actor = { id: req.user.sub, name: req.user.name };
    await Promise.all(
      [...recipients].map((recipientId) => {
        const isAuthor = recipientId === existingPost.user_id;
        return createNotification({
          userId: recipientId,
          type: 'comment',
          message: isAuthor
            ? `${req.user.name} commented on your post: ${existingPost.title}`
            : `${req.user.name} also commented on a post you commented on: ${existingPost.title}`,
          postId: req.params.id,
          actor,
        });
      }),
    );

    return res.status(201).json(comment);
  } catch (error) {
    console.error('POST /posts/:id/comments failed:', error.message);
    return res.status(500).json({ error: 'Failed to add comment' });
  }
});

router.post('/:id/gone', async function (req, res) {
  try {
    const docRef = db.collection(POSTS).doc(req.params.id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({ error: 'Post not found' });
    }

    if (doc.data().user_id !== req.user.sub) {
      return res.status(403).json({ error: 'Only the post author can mark it as gone' });
    }

    await docRef.update({ isActive: false });
    return res.json({ ok: true });
  } catch (error) {
    console.error('POST /posts/:id/gone failed:', error.message);
    return res.status(500).json({ error: 'Failed to mark post as gone' });
  }
});

export default router;
