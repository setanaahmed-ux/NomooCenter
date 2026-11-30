import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../../utils/asyncHandler";
import { db, FieldValue, fromSnap, getOr404, HttpError, Timestamp } from "../../utils/firebase";
import { authorOf, requireAuth } from "../../middleware/auth";
import { usersCol } from "../users/users.service";

// Firestore layout:
//   posts/{postId}                      { author, body, createdAt, commentCount }
//   posts/{postId}/comments/{commentId} { author, body, createdAt }
export const communityRouter = Router();

const posts = () => db.collection("posts");
const PAGE_SIZE = 20;

// Feed: newest posts first, each with its comments. Pass ?cursor=<last post id>
// for the next page.
communityRouter.get(
  "/posts",
  asyncHandler(async (req, res) => {
    let query = posts().orderBy("createdAt", "desc").limit(PAGE_SIZE);
    if (typeof req.query.cursor === "string") {
      const cursorSnap = await posts().doc(req.query.cursor).get();
      if (cursorSnap.exists) query = query.startAfter(cursorSnap);
    }
    const snap = await query.get();
    const items = await Promise.all(
      snap.docs.map(async (doc) => {
        const comments = await doc.ref.collection("comments").orderBy("createdAt", "asc").get();
        return { ...fromSnap(doc), comments: comments.docs.map(fromSnap) };
      })
    );
    const nextCursor = snap.size === PAGE_SIZE ? snap.docs[snap.size - 1].id : null;
    res.json({ posts: items, nextCursor });
  })
);

const createPostSchema = z.object({ body: z.string().trim().min(1).max(5000) });

communityRouter.post(
  "/posts",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { body } = createPostSchema.parse(req.body);
    const ref = await posts().add({
      author: authorOf(req.user!),
      body,
      createdAt: Timestamp.now(),
      commentCount: 0,
    });
    res.status(201).json({ post: { ...fromSnap(await ref.get()), comments: [] } });
  })
);

communityRouter.delete(
  "/posts/:id",
  requireAuth,
  asyncHandler(async (req, res) => {
    const snap = await getOr404("posts", req.params.id, "Post");
    if (snap.get("author.id") !== req.user!.sub && req.user!.role !== "ADMIN") {
      throw new HttpError(403, "Not your post");
    }
    await db.recursiveDelete(snap.ref); // also removes its comments
    res.status(204).end();
  })
);

const createCommentSchema = z.object({ body: z.string().trim().min(1).max(2000) });

communityRouter.post(
  "/posts/:id/comments",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { body } = createCommentSchema.parse(req.body);
    const post = await getOr404("posts", req.params.id, "Post");
    const ref = post.ref.collection("comments").doc();
    const batch = db.batch();
    batch.set(ref, { author: authorOf(req.user!), body, createdAt: Timestamp.now() });
    batch.update(post.ref, { commentCount: FieldValue.increment(1) });
    await batch.commit();
    res.status(201).json({ comment: fromSnap(await ref.get()) });
  })
);

communityRouter.delete(
  "/posts/:id/comments/:commentId",
  requireAuth,
  asyncHandler(async (req, res) => {
    const post = await getOr404("posts", req.params.id, "Post");
    const comment = await post.ref.collection("comments").doc(req.params.commentId).get();
    if (!comment.exists) throw new HttpError(404, "Comment not found");
    if (comment.get("author.id") !== req.user!.sub && req.user!.role !== "ADMIN") {
      throw new HttpError(403, "Not your comment");
    }
    const batch = db.batch();
    batch.delete(comment.ref);
    batch.update(post.ref, { commentCount: FieldValue.increment(-1) });
    await batch.commit();
    res.status(204).end();
  })
);

// Members directory — public fields only (no emails).
communityRouter.get(
  "/members",
  asyncHandler(async (_req, res) => {
    const snap = await usersCol().orderBy("createdAt", "asc").limit(100).get();
    const members = snap.docs.map((d) => {
      const { id, name, avatarUrl, role, createdAt } = fromSnap(d);
      return { id, name, avatarUrl, role, createdAt };
    });
    res.json({ members });
  })
);
