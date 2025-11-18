import { internalMutation } from "./_generated/server";

/**
 * Migration: Assign orphaned posts (without conversationId) to conversations
 * This should be run once to migrate existing data
 */
export const migrateOrphanedPosts = internalMutation({
  args: {},
  handler: async (ctx) => {
    // Get all posts without conversationId
    const allPosts = await ctx.db.query("posts").collect();
    const orphanedPosts = allPosts.filter((post) => !post.conversationId);

    if (orphanedPosts.length === 0) {
      return { migrated: 0, message: "No orphaned posts found" };
    }

    // Group orphaned posts by userId
    const postsByUser = new Map<string, typeof orphanedPosts>();
    for (const post of orphanedPosts) {
      if (!postsByUser.has(post.userId)) {
        postsByUser.set(post.userId, []);
      }
      postsByUser.get(post.userId)!.push(post);
    }

    let migratedCount = 0;

    // For each user, create a migration conversation and assign their orphaned posts
    for (const [userId, posts] of postsByUser.entries()) {
      // Sort posts by createdAt to maintain order
      posts.sort((a, b) => a.createdAt - b.createdAt);

      // Create a migration conversation
      const conversationId = await ctx.db.insert("conversations", {
        title: "Migrated Posts",
        userId,
        createdAt: posts[0].createdAt,
        updatedAt: posts[posts.length - 1].createdAt,
      });

      // Assign all orphaned posts to this conversation
      for (const post of posts) {
        await ctx.db.patch(post._id, {
          conversationId,
        });
        migratedCount++;
      }
    }

    return {
      migrated: migratedCount,
      conversationsCreated: postsByUser.size,
      message: `Migrated ${migratedCount} posts into ${postsByUser.size} conversations`,
    };
  },
});

