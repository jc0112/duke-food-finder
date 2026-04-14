import { Router } from 'express';
import { db } from './firebase.js';

const router = Router();
const NOTIFICATIONS = 'notifications';

function sortNewestFirst(items) {
  return items.sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
}

async function getOwnedNotification(req, res) {
  const docRef = db.collection(NOTIFICATIONS).doc(req.params.id);
  const doc = await docRef.get();

  if (!doc.exists) {
    res.status(404).json({ error: 'Notification not found' });
    return null;
  }

  const data = doc.data();
  if (data.user_id !== req.user.sub) {
    res.status(403).json({ error: 'Forbidden' });
    return null;
  }

  return { docRef, data };
}

router.get('/', async function (req, res) {
  try {
    const snapshot = await db
      .collection(NOTIFICATIONS)
      .where('user_id', '==', req.user.sub)
      .get();

    const notifications = sortNewestFirst(
      snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })),
    );

    return res.json(notifications);
  } catch (error) {
    console.error('GET /notifications failed:', error.message);
    return res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

router.post('/:id/read', async function (req, res) {
  try {
    const owned = await getOwnedNotification(req, res);
    if (!owned) return;

    await owned.docRef.update({ read: true });
    return res.json({ ok: true });
  } catch (error) {
    console.error('POST /notifications/:id/read failed:', error.message);
    return res.status(500).json({ error: 'Failed to mark notification as read' });
  }
});

router.post('/read-all', async function (req, res) {
  try {
    const snapshot = await db
      .collection(NOTIFICATIONS)
      .where('user_id', '==', req.user.sub)
      .get();

    const batch = db.batch();
    snapshot.docs.forEach((doc) => {
      if (doc.data().read !== true) {
        batch.update(doc.ref, { read: true });
      }
    });

    await batch.commit();
    return res.json({ ok: true });
  } catch (error) {
    console.error('POST /notifications/read-all failed:', error.message);
    return res.status(500).json({ error: 'Failed to mark all notifications as read' });
  }
});

router.delete('/:id', async function (req, res) {
  try {
    const owned = await getOwnedNotification(req, res);
    if (!owned) return;

    await owned.docRef.delete();
    return res.json({ ok: true });
  } catch (error) {
    console.error('DELETE /notifications/:id failed:', error.message);
    return res.status(500).json({ error: 'Failed to delete notification' });
  }
});

export default router;
