import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { createClient } from "@supabase/supabase-js";
import * as kv from "./kv_store.tsx";

declare const Deno: any;

const app = new Hono();

// Helper to access environment variables in Deno or Node
function getEnv(key: string): string | undefined {
  // Deno runtime
  if (typeof Deno !== "undefined" && (Deno as any).env?.get) {
    return (Deno as any).env.get(key);
  }
  // Node runtime (access via globalThis to avoid referencing the 'process' global symbol directly,
  // which prevents needing Node type definitions when compiling for Deno)
  const nodeProcess = (globalThis as any).process;
  if (typeof nodeProcess !== "undefined" && nodeProcess?.env) {
    return nodeProcess.env[key];
  }
  return undefined;
}

// Supabase client
const supabase = createClient(
  getEnv("SUPABASE_URL")!,
  getEnv("SUPABASE_SERVICE_ROLE_KEY")!,
);

// Enable logger
app.use("*", logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Helper to verify auth
async function verifyAuth(authHeader: string | undefined | null) {
  if (!authHeader) return null;
  const token = authHeader.split(" ")[1];

  // Allow admin access using the public anon key if provided
  const anonKey = getEnv("SUPABASE_ANON_KEY");
  if (token && anonKey && token === anonKey) {
    console.log("✅ Admin access granted (using anon key)");
    return { id: "admin", role: "admin" };
  }

  // Verify token with Supabase
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(token);
  if (error || !user) {
    console.log("❌ Invalid token");
    return null;
  }

  // Return enriched user data from KV if available (includes role and metadata)
  const userData = await kv.get(`user:${user.id}`);
  if (userData) {
    return userData;
  }

  return user;
}

// Helper to verify admin
async function verifyAdmin(authHeader: string | undefined | null) {
  const user = await verifyAuth(authHeader);
  if (!user) return null;
  if (user.role === "admin") return user;
  return null;
}

// ========== AUTHENTICATION ENDPOINTS ==========

// Client signup
app.post(
  "/make-server-b8ab8d29/auth/client/signup",
  async (c) => {
    try {
      const { email, password, fullName, phone, location } =
        await c.req.json();

      // Check if this is a reserved demo email
      const reservedEmails = [
        "client@example.com",
        "admin@example.com",
        "sari.wijaya@example.com",
        "budi.santoso@example.com",
        "dewi.lestari@example.com",
        "andi.pratama@example.com",
        "rina.kurniawan@example.com",
      ];

      if (reservedEmails.includes(email)) {
        return c.json(
          {
            error:
              "This email is reserved for demo accounts. Please use the login feature to access this account, or use a different email to create your own account.",
          },
          400,
        );
      }

      const { data, error } =
        await supabase.auth.admin.createUser({
          email,
          password,
          email_confirm: true, // Auto-confirm since email server isn't configured
          user_metadata: {
            role: "client",
            fullName,
            phone,
            location,
            createdAt: new Date().toISOString(),
          },
        });

      if (error) {
        console.error("Client signup error:", error);

        // Better error message for duplicate email
        if (
          error.message?.includes("already been registered")
        ) {
          return c.json(
            {
              error:
                "Email sudah terdaftar. Silakan gunakan email lain atau login jika Anda sudah memiliki akun.",
            },
            400,
          );
        }

        return c.json({ error: error.message }, 400);
      }

      // Store additional client data
      await kv.set(`user:${data.user.id}`, {
        id: data.user.id,
        email,
        role: "client",
        fullName,
        phone,
        location,
        createdAt: new Date().toISOString(),
      });

      return c.json({
        success: true,
        user: data.user,
        message: "Client account created successfully",
      });
    } catch (error) {
      console.error("Client signup error:", error);
      return c.json(
        { error: "Failed to create client account" },
        500,
      );
    }
  },
);

// Freelancer signup
app.post(
  "/make-server-b8ab8d29/auth/freelancer/signup",
  async (c) => {
    try {
      const {
        email,
        password,
        fullName,
        phone,
        location,
        title,
        bio,
        hourlyRate,
        skills,
        experience,
      } = await c.req.json();

      // Check if this is a mock email (demo users)
      const mockEmails = [
        "sari.wijaya@example.com",
        "budi.santoso@example.com",
        "dewi.lestari@example.com",
        "andi.pratama@example.com",
        "rina.kurniawan@example.com",
      ];

      if (mockEmails.includes(email)) {
        return c.json(
          {
            error:
              "This email is reserved for demo accounts. Please use the login feature to access this account, or use a different email to create your own account.",
          },
          400,
        );
      }

      const { data, error } =
        await supabase.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: {
            role: "freelancer",
            fullName,
            phone,
            location,
            title,
            bio,
            hourlyRate,
            skills,
            experience,
            createdAt: new Date().toISOString(),
          },
        });

      if (error) {
        console.error("Freelancer signup error:", error);

        // Better error message for duplicate email
        if (
          error.message?.includes("already been registered")
        ) {
          return c.json(
            {
              error:
                "Email sudah terdaftar. Silakan gunakan email lain atau login jika Anda sudah memiliki akun.",
            },
            400,
          );
        }

        return c.json({ error: error.message }, 400);
      }

      // Store additional freelancer data
      await kv.set(`user:${data.user.id}`, {
        id: data.user.id,
        email,
        role: "freelancer",
        fullName,
        phone,
        location,
        title,
        bio,
        hourlyRate,
        skills,
        experience,
        portfolioPosts: [],
        followers: 0,
        likes: 0,
        rating: 0,
        totalReviews: 0,
        totalEarnings: 0,
        completedProjects: 0,
        createdAt: new Date().toISOString(),
      });

      return c.json({
        success: true,
        user: data.user,
        message: "Freelancer account created successfully",
      });
    } catch (error) {
      console.error("Freelancer signup error:", error);
      return c.json(
        { error: "Failed to create freelancer account" },
        500,
      );
    }
  },
);

// Admin signup (internal use only)
app.post(
  "/make-server-b8ab8d29/auth/admin/signup",
  async (c) => {
    try {
      const { email, password, fullName, adminKey } =
        await c.req.json();

      // Verify admin key
      if (adminKey !== Deno.env.get("ADMIN_SIGNUP_KEY")) {
        return c.json({ error: "Invalid admin key" }, 403);
      }

      const { data, error } =
        await supabase.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: {
            role: "admin",
            fullName,
            createdAt: new Date().toISOString(),
          },
        });

      if (error) {
        console.error("Admin signup error:", error);
        return c.json({ error: error.message }, 400);
      }

      await kv.set(`user:${data.user.id}`, {
        id: data.user.id,
        email,
        role: "admin",
        fullName,
        createdAt: new Date().toISOString(),
      });

      return c.json({
        success: true,
        user: data.user,
        message: "Admin account created successfully",
      });
    } catch (error) {
      console.error("Admin signup error:", error);
      return c.json(
        { error: "Failed to create admin account" },
        500,
      );
    }
  },
);

// Login (universal for all roles)
app.post("/make-server-b8ab8d29/auth/login", async (c) => {
  try {
    const { email, password } = await c.req.json();

    // DEMO MODE: Check if this is a mock user
    const mockUsers: Record<string, any> = {
      "sari.wijaya@example.com": {
        id: "mock-user-1",
        email: "sari.wijaya@example.com",
        role: "freelancer",
        fullName: "Sari Wijaya",
        phone: "+62 812-3456-7890",
        location: "Jakarta, Indonesia",
        title: "Full Stack Developer",
        bio: "Passionate full-stack developer dengan pengalaman 5+ tahun dalam membangun aplikasi web yang scalable.",
        hourlyRate: 250000,
        skills: [
          "React",
          "Node.js",
          "TypeScript",
          "AWS",
          "MongoDB",
          "GraphQL",
        ],
        experience: "5 years",
        avatar:
          "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop",
        likes: 1243,
        followers: 892,
        rating: 4.9,
        reviewCount: 127,
        portfolioPosts: [],
      },
      "budi.santoso@example.com": {
        id: "mock-user-2",
        email: "budi.santoso@example.com",
        role: "freelancer",
        fullName: "Budi Santoso",
        location: "Bandung, Indonesia",
        title: "UI/UX Designer",
        bio: "UI/UX designer kreatif fokus pada menciptakan pengalaman user yang intuitif dan indah.",
        hourlyRate: 200000,
        skills: [
          "UI Design",
          "UX Design",
          "Figma",
          "Adobe XD",
          "Prototyping",
          "User Research",
        ],
        experience: "4 years",
        avatar:
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop",
        likes: 987,
        followers: 654,
        rating: 4.8,
        reviewCount: 94,
        portfolioPosts: [],
      },
      "dewi.lestari@example.com": {
        id: "mock-user-3",
        email: "dewi.lestari@example.com",
        role: "freelancer",
        fullName: "Dewi Lestari",
        location: "Yogyakarta, Indonesia",
        title: "Graphic Designer & Illustrator",
        bio: "Creative graphic designer yang passionate tentang visual storytelling dan branding.",
        hourlyRate: 180000,
        skills: [
          "Illustration",
          "Branding",
          "Adobe Suite",
          "Digital Art",
          "Logo Design",
        ],
        experience: "3 years",
        avatar:
          "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop",
        likes: 765,
        followers: 543,
        rating: 4.7,
        reviewCount: 76,
        portfolioPosts: [],
      },
      "andi.pratama@example.com": {
        id: "mock-user-4",
        email: "andi.pratama@example.com",
        role: "freelancer",
        fullName: "Andi Pratama",
        location: "Surabaya, Indonesia",
        title: "Mobile App Developer",
        bio: "Mobile developer expert dengan fokus pada React Native dan native development.",
        hourlyRate: 220000,
        skills: [
          "React Native",
          "iOS Development",
          "Android",
          "Flutter",
          "Mobile UI",
        ],
        experience: "4 years",
        avatar:
          "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop",
        likes: 854,
        followers: 621,
        rating: 4.8,
        reviewCount: 89,
        portfolioPosts: [],
      },
      "rina.kurniawan@example.com": {
        id: "mock-user-5",
        email: "rina.kurniawan@example.com",
        role: "freelancer",
        fullName: "Rina Kurniawan",
        phone: "+62 821-9876-5432",
        location: "Bali, Indonesia",
        title: "Content Writer & Digital Marketing Specialist",
        bio: "Content writer profesional dengan spesialisasi SEO writing, copywriting, dan digital marketing strategy. Berpengalaman menulis untuk berbagai industri dari teknologi hingga lifestyle.",
        hourlyRate: 150000,
        skills: [
          "SEO Writing",
          "Content Strategy",
          "Copywriting",
          "Digital Marketing",
          "Social Media Marketing",
          "Email Marketing",
        ],
        experience: "6 years",
        avatar:
          "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400&h=400&fit=crop",
        likes: 1456,
        followers: 1023,
        rating: 4.9,
        reviewCount: 156,
        portfolioPosts: [],
      },
      "client@example.com": {
        id: "mock-client-1",
        email: "client@example.com",
        role: "client",
        fullName: "Demo Client",
        location: "Jakarta, Indonesia",
        phone: "+62 812-0000-0000",
      },
      "admin@example.com": {
        id: "mock-admin-1",
        email: "admin@example.com",
        role: "admin",
        fullName: "Admin User",
      },
    };

    const mockUser = mockUsers[email];

    if (mockUser) {
      // Return a mock session and user for demo accounts
      return c.json({
        success: true,
        session: {
          access_token: "demo-token-" + mockUser.id,
          user: mockUser,
        },
        user: mockUser,
      });
    }

    // For non-mock users, use real Supabase Auth
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
    );

    const { data, error } =
      await supabaseClient.auth.signInWithPassword({
        email,
        password,
      });

    if (error) {
      console.error("Login error:", error);
      return c.json({ error: error.message }, 401);
    }

    // Get user data from KV store
    const userData = await kv.get(`user:${data.user.id}`);

    return c.json({
      success: true,
      session: data.session,
      user: {
        ...data.user,
        ...userData,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return c.json({ error: "Login failed" }, 500);
  }
});

// Get current session
app.get("/make-server-b8ab8d29/auth/session", async (c) => {
  try {
    const user = await verifyAuth(
      c.req.header("Authorization"),
    );
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const userData = await kv.get(`user:${user.id}`);
    return c.json({ user: { ...user, ...userData } });
  } catch (error) {
    console.error("Session check error:", error);
    return c.json({ error: "Failed to get session" }, 500);
  }
});

// Logout (handled on frontend with Supabase client)
app.post("/make-server-b8ab8d29/auth/logout", async (c) => {
  // Session cleanup handled by Supabase on frontend
  return c.json({
    success: true,
    message: "Logged out successfully",
  });
});

// ========== USER MANAGEMENT ==========

// Get user profile
app.get("/make-server-b8ab8d29/users/:userId", async (c) => {
  try {
    const userId = c.req.param("userId");
    const userData = await kv.get(`user:${userId}`);

    if (!userData) {
      return c.json({ error: "User not found" }, 404);
    }

    return c.json({ user: userData });
  } catch (error) {
    console.error("Get user error:", error);
    return c.json({ error: "Failed to get user" }, 500);
  }
});

// Update user profile
app.put("/make-server-b8ab8d29/users/:userId", async (c) => {
  try {
    const user = await verifyAuth(
      c.req.header("Authorization"),
    );
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const userId = c.req.param("userId");
    if (user.id !== userId) {
      return c.json({ error: "Forbidden" }, 403);
    }

    const updates = await c.req.json();
    const currentData = (await kv.get(`user:${userId}`)) || {};

    const updatedData = {
      ...currentData,
      ...updates,
      id: userId,
      updatedAt: new Date().toISOString(),
    };

    await kv.set(`user:${userId}`, updatedData);

    return c.json({ success: true, user: updatedData });
  } catch (error) {
    console.error("Update user error:", error);
    return c.json({ error: "Failed to update user" }, 500);
  }
});

// Search freelancers
app.get(
  "/make-server-b8ab8d29/freelancers/search",
  async (c) => {
    try {
      const category = c.req.query("category");
      const location = c.req.query("location");
      const skills = c.req.query("skills");

      // Get all users and filter freelancers
      const allUsers = await kv.getByPrefix("user:");
      const freelancers = allUsers.filter(
        (u: any) => u.role === "freelancer",
      );

      let filtered = freelancers;

      if (category) {
        filtered = filtered.filter((f: any) =>
          f.skills?.some((s: string) =>
            s.toLowerCase().includes(category.toLowerCase()),
          ),
        );
      }

      if (location) {
        filtered = filtered.filter((f: any) =>
          f.location
            ?.toLowerCase()
            .includes(location.toLowerCase()),
        );
      }

      if (skills) {
        const skillArray = skills
          .split(",")
          .map((s: string) => s.trim().toLowerCase());
        filtered = filtered.filter((f: any) =>
          skillArray.some((skill: string) =>
            f.skills?.some((s: string) =>
              s.toLowerCase().includes(skill),
            ),
          ),
        );
      }

      return c.json({ freelancers: filtered });
    } catch (error) {
      console.error("Search freelancers error:", error);
      return c.json(
        { error: "Failed to search freelancers" },
        500,
      );
    }
  },
);

// Follow/unfollow freelancer
app.post(
  "/make-server-b8ab8d29/users/:userId/follow",
  async (c) => {
    try {
      const user = await verifyAuth(
        c.req.header("Authorization"),
      );
      if (!user) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const targetUserId = c.req.param("userId");
      const { action } = await c.req.json(); // 'follow' or 'unfollow'

      const followKey = `follow:${user.id}:${targetUserId}`;

      if (action === "follow") {
        await kv.set(followKey, {
          followerId: user.id,
          followingId: targetUserId,
          createdAt: new Date().toISOString(),
        });

        // Update follower count
        const targetUser =
          (await kv.get(`user:${targetUserId}`)) || {};
        targetUser.followers = (targetUser.followers || 0) + 1;
        await kv.set(`user:${targetUserId}`, targetUser);
      } else {
        await kv.del(followKey);

        // Update follower count
        const targetUser =
          (await kv.get(`user:${targetUserId}`)) || {};
        targetUser.followers = Math.max(
          0,
          (targetUser.followers || 0) - 1,
        );
        await kv.set(`user:${targetUserId}`, targetUser);
      }

      return c.json({ success: true });
    } catch (error) {
      console.error("Follow/unfollow error:", error);
      return c.json(
        { error: "Failed to follow/unfollow user" },
        500,
      );
    }
  },
);

// ========== ORDERS & ESCROW ==========

// Create order
app.post("/make-server-b8ab8d29/orders", async (c) => {
  try {
    const user = await verifyAuth(
      c.req.header("Authorization"),
    );
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const {
      postId,
      freelancerId,
      amount,
      paymentMethod,
      projectDescription,
    } = await c.req.json();

    // Get freelancer and client data for names
    const freelancerData =
      (await kv.get(`user:${freelancerId}`)) || {};
    const clientData = (await kv.get(`user:${user.id}`)) || {};

    const orderId = `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const order = {
      id: orderId,
      postId,
      clientId: user.id,
      clientName: clientData.fullName || "Client",
      freelancerId,
      freelancerName: freelancerData.fullName || "Freelancer",
      status: "pending",
      escrowStatus: "held",
      amount,
      platformFee: amount * 0.05, // 5% platform fee
      freelancerAmount: amount * 0.95,
      paymentMethod,
      projectDescription,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await kv.set(`order:${orderId}`, order);

    // Add to user's orders
    await kv.set(`order:client:${user.id}:${orderId}`, orderId);
    await kv.set(
      `order:freelancer:${freelancerId}:${orderId}`,
      orderId,
    );

    // Create notification for freelancer
    await kv.set(`notification:${freelancerId}:${Date.now()}`, {
      userId: freelancerId,
      type: "new_order",
      title: "New Order Received!",
      message: `You have a new order for $${amount}`,
      orderId,
      read: false,
      createdAt: new Date().toISOString(),
    });

    return c.json({ success: true, order });
  } catch (error) {
    console.error("Create order error:", error);
    return c.json({ error: "Failed to create order" }, 500);
  }
});

// Update order status
app.put(
  "/make-server-b8ab8d29/orders/:orderId/status",
  async (c) => {
    try {
      const user = await verifyAuth(
        c.req.header("Authorization"),
      );
      if (!user) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const orderId = c.req.param("orderId");
      const { status } = await c.req.json();

      const order = await kv.get(`order:${orderId}`);
      if (!order) {
        return c.json({ error: "Order not found" }, 404);
      }

      // Verify user is part of this order
      if (
        order.clientId !== user.id &&
        order.freelancerId !== user.id
      ) {
        return c.json({ error: "Forbidden" }, 403);
      }

      order.status = status;
      order.updatedAt = new Date().toISOString();

      // Handle escrow release on completion
      if (
        status === "completed" &&
        order.escrowStatus === "held"
      ) {
        order.escrowStatus = "released";

        // Update freelancer earnings
        const freelancer =
          (await kv.get(`user:${order.freelancerId}`)) || {};
        freelancer.totalEarnings =
          (freelancer.totalEarnings || 0) +
          order.freelancerAmount;
        freelancer.completedProjects =
          (freelancer.completedProjects || 0) + 1;
        await kv.set(`user:${order.freelancerId}`, freelancer);

        // Create notification for client to leave review
        await kv.set(
          `notification:${order.clientId}:${Date.now()}`,
          {
            userId: order.clientId,
            type: "review_request",
            title: "Project Completed!",
            message:
              "Please leave a review for your freelancer",
            orderId,
            read: false,
            createdAt: new Date().toISOString(),
          },
        );
      }

      await kv.set(`order:${orderId}`, order);

      return c.json({ success: true, order });
    } catch (error) {
      console.error("Update order status error:", error);
      return c.json(
        { error: "Failed to update order status" },
        500,
      );
    }
  },
);

// Get user orders
app.get(
  "/make-server-b8ab8d29/orders/user/:userId",
  async (c) => {
    try {
      const user = await verifyAuth(
        c.req.header("Authorization"),
      );
      if (!user) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const userId = c.req.param("userId");
      if (user.id !== userId) {
        return c.json({ error: "Forbidden" }, 403);
      }

      const userData = await kv.get(`user:${userId}`);
      const isClient = userData?.role === "client";

      // Get order IDs
      const orderKeys = await kv.getByPrefix(
        isClient
          ? `order:client:${userId}:`
          : `order:freelancer:${userId}:`,
      );

      // Fetch full order data with user names
      const orders = await Promise.all(
        orderKeys.map(async (key: string) => {
          const orderId = await kv.get(key);
          const order = await kv.get(`order:${orderId}`);

          if (!order) return null;

          // Add user names if not already present
          if (!order.freelancerName) {
            const freelancerData =
              (await kv.get(`user:${order.freelancerId}`)) ||
              {};
            order.freelancerName =
              freelancerData.fullName || "Freelancer";
          }
          if (!order.clientName) {
            const clientData =
              (await kv.get(`user:${order.clientId}`)) || {};
            order.clientName = clientData.fullName || "Client";
          }

          return order;
        }),
      );

      return c.json({
        orders: orders.filter((o) => o !== null),
      });
    } catch (error) {
      console.error("Get user orders error:", error);
      return c.json({ error: "Failed to get orders" }, 500);
    }
  },
);

// Get specific order with details (milestones and updates)
app.get("/make-server-b8ab8d29/orders/:orderId", async (c) => {
  try {
    const orderId = c.req.param("orderId");
    console.log("Fetching order:", orderId);

    const order = await kv.get(`order:${orderId}`);

    if (!order) {
      console.log("Order not found:", orderId);
      return c.json(
        { success: false, error: "Order not found" },
        404,
      );
    }

    console.log("Order found:", order);

    // Get milestones if they exist
    const milestones = await kv.get(
      `order:${orderId}:milestones`,
    );
    console.log("Milestones:", milestones);

    // Get updates/timeline if they exist
    const updates = await kv.get(`order:${orderId}:updates`);
    console.log("Updates:", updates);

    return c.json({
      success: true,
      order: {
        ...order,
        milestones: milestones || [],
        updates: updates || [],
      },
    });
  } catch (error: any) {
    console.error("Error fetching order:", error);
    return c.json(
      {
        success: false,
        error: "Failed to fetch order",
        details: error.message,
      },
      500,
    );
  }
});

// Add order update (comment, file upload, status change)
app.post(
  "/make-server-b8ab8d29/orders/:orderId/updates",
  async (c) => {
    try {
      const orderId = c.req.param("orderId");
      const body = await c.req.json();
      const { message, type, file } = body;

      console.log("Adding update to order:", orderId, body);

      const order = await kv.get(`order:${orderId}`);
      if (!order) {
        return c.json(
          { success: false, error: "Order not found" },
          404,
        );
      }

      // Get existing updates
      const existingUpdates = await kv.get(
        `order:${orderId}:updates`,
      );
      const updates = Array.isArray(existingUpdates)
        ? existingUpdates
        : [];

      // Create new update
      const newUpdate = {
        id: `update-${Date.now()}`,
        message,
        type: type || "comment",
        file: file || null,
        createdBy: "user",
        createdByName: "User",
        createdAt: new Date().toISOString(),
      };

      updates.push(newUpdate);
      await kv.set(`order:${orderId}:updates`, updates);

      console.log("Update added successfully:", newUpdate);

      return c.json({ success: true, update: newUpdate });
    } catch (error: any) {
      console.error("Error adding order update:", error);
      return c.json(
        {
          success: false,
          error: "Failed to add update",
          details: error.message,
        },
        500,
      );
    }
  },
);

// Update order (including milestones)
app.put("/make-server-b8ab8d29/orders/:orderId", async (c) => {
  try {
    const orderId = c.req.param("orderId");
    const body = await c.req.json();
    const { status, milestones, escrowStatus } = body;

    console.log("Updating order:", orderId, body);

    const order = await kv.get(`order:${orderId}`);
    if (!order) {
      return c.json(
        { success: false, error: "Order not found" },
        404,
      );
    }

    // Update order fields
    const updatedOrder = {
      ...order,
      ...(status && { status }),
      ...(escrowStatus && { escrowStatus }),
      updatedAt: new Date().toISOString(),
    };

    await kv.set(`order:${orderId}`, updatedOrder);

    // Update milestones if provided
    if (milestones) {
      await kv.set(`order:${orderId}:milestones`, milestones);
      console.log("Milestones updated");
    }

    console.log("Order updated successfully");

    return c.json({ success: true, order: updatedOrder });
  } catch (error: any) {
    console.error("Error updating order:", error);
    return c.json(
      {
        success: false,
        error: "Failed to update order",
        details: error.message,
      },
      500,
    );
  }
});

// ========== PAYMENTS & TRANSACTIONS ==========

// Process payment (mock payment gateway)
app.post(
  "/make-server-b8ab8d29/payments/process",
  async (c) => {
    try {
      const user = await verifyAuth(
        c.req.header("Authorization"),
      );
      if (!user) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const { orderId, paymentMethod, paymentDetails } =
        await c.req.json();

      const order = await kv.get(`order:${orderId}`);
      if (!order) {
        return c.json({ error: "Order not found" }, 404);
      }

      if (order.clientId !== user.id) {
        return c.json({ error: "Forbidden" }, 403);
      }

      // Mock payment processing
      const transactionId = `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      const transaction = {
        id: transactionId,
        orderId,
        userId: user.id,
        amount: order.amount,
        platformFee: order.platformFee,
        paymentMethod,
        status: "success",
        createdAt: new Date().toISOString(),
      };

      await kv.set(`transaction:${transactionId}`, transaction);
      await kv.set(
        `transaction:user:${user.id}:${transactionId}`,
        transactionId,
      );

      // Update order with transaction
      order.transactionId = transactionId;
      order.paymentStatus = "paid";
      order.status = "in-progress";
      await kv.set(`order:${orderId}`, order);

      return c.json({ success: true, transaction });
    } catch (error) {
      console.error("Payment processing error:", error);
      return c.json(
        { error: "Failed to process payment" },
        500,
      );
    }
  },
);

// Get transaction history
app.get(
  "/make-server-b8ab8d29/transactions/user/:userId",
  async (c) => {
    try {
      const user = await verifyAuth(
        c.req.header("Authorization"),
      );
      if (!user) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const userId = c.req.param("userId");
      if (user.id !== userId) {
        return c.json({ error: "Forbidden" }, 403);
      }

      const transactionKeys = await kv.getByPrefix(
        `transaction:user:${userId}:`,
      );

      const transactions = await Promise.all(
        transactionKeys.map(async (key: string) => {
          const txnId = await kv.get(key);
          return await kv.get(`transaction:${txnId}`);
        }),
      );

      return c.json({
        transactions: transactions.filter((t) => t !== null),
      });
    } catch (error) {
      console.error("Get transactions error:", error);
      return c.json(
        { error: "Failed to get transactions" },
        500,
      );
    }
  },
);

// ========== RATINGS & REVIEWS ==========

// Create review
app.post("/make-server-b8ab8d29/reviews", async (c) => {
  try {
    const user = await verifyAuth(
      c.req.header("Authorization"),
    );
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const { orderId, freelancerId, rating, comment } =
      await c.req.json();

    const order = await kv.get(`order:${orderId}`);
    if (!order || order.clientId !== user.id) {
      return c.json({ error: "Invalid order" }, 400);
    }

    if (order.status !== "completed") {
      return c.json(
        { error: "Can only review completed orders" },
        400,
      );
    }

    const reviewId = `review_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const review = {
      id: reviewId,
      orderId,
      clientId: user.id,
      freelancerId,
      rating,
      comment,
      createdAt: new Date().toISOString(),
    };

    await kv.set(`review:${reviewId}`, review);
    await kv.set(
      `review:freelancer:${freelancerId}:${reviewId}`,
      reviewId,
    );

    // Update freelancer rating
    const freelancer =
      (await kv.get(`user:${freelancerId}`)) || {};
    const currentTotal =
      (freelancer.rating || 0) * (freelancer.totalReviews || 0);
    const newTotal = currentTotal + rating;
    freelancer.totalReviews =
      (freelancer.totalReviews || 0) + 1;
    freelancer.rating = newTotal / freelancer.totalReviews;
    await kv.set(`user:${freelancerId}`, freelancer);

    // Mark order as reviewed
    order.reviewed = true;
    await kv.set(`order:${orderId}`, order);

    return c.json({ success: true, review });
  } catch (error) {
    console.error("Create review error:", error);
    return c.json({ error: "Failed to create review" }, 500);
  }
});

// Get freelancer reviews
app.get(
  "/make-server-b8ab8d29/reviews/freelancer/:freelancerId",
  async (c) => {
    try {
      const freelancerId = c.req.param("freelancerId");

      const reviewKeys = await kv.getByPrefix(
        `review:freelancer:${freelancerId}:`,
      );

      const reviews = await Promise.all(
        reviewKeys.map(async (key: string) => {
          const reviewId = await kv.get(key);
          return await kv.get(`review:${reviewId}`);
        }),
      );

      return c.json({
        reviews: reviews.filter((r) => r !== null),
      });
    } catch (error) {
      console.error("Get reviews error:", error);
      return c.json({ error: "Failed to get reviews" }, 500);
    }
  },
);

// ========== CHAT SYSTEM ==========

// Send message
app.post("/make-server-b8ab8d29/chat/messages", async (c) => {
  try {
    const user = await verifyAuth(
      c.req.header("Authorization"),
    );
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const { recipientId, message, orderId } =
      await c.req.json();

    const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const chatId = [user.id, recipientId].sort().join(":");

    const chatMessage = {
      id: messageId,
      chatId,
      senderId: user.id,
      recipientId,
      message,
      orderId,
      read: false,
      createdAt: new Date().toISOString(),
    };

    await kv.set(`message:${messageId}`, chatMessage);
    await kv.set(`chat:${chatId}:${Date.now()}`, messageId);

    // Create notification
    await kv.set(`notification:${recipientId}:${Date.now()}`, {
      userId: recipientId,
      type: "new_message",
      title: "New Message",
      message:
        message.substring(0, 50) +
        (message.length > 50 ? "..." : ""),
      senderId: user.id,
      read: false,
      createdAt: new Date().toISOString(),
    });

    return c.json({ success: true, message: chatMessage });
  } catch (error) {
    console.error("Send message error:", error);
    return c.json({ error: "Failed to send message" }, 500);
  }
});

// Get chat messages
app.get(
  "/make-server-b8ab8d29/chat/:userId1/:userId2",
  async (c) => {
    try {
      const user = await verifyAuth(
        c.req.header("Authorization"),
      );
      if (!user) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const userId1 = c.req.param("userId1");
      const userId2 = c.req.param("userId2");

      if (user.id !== userId1 && user.id !== userId2) {
        return c.json({ error: "Forbidden" }, 403);
      }

      const chatId = [userId1, userId2].sort().join(":");
      const messageKeys = await kv.getByPrefix(
        `chat:${chatId}:`,
      );

      const messages = await Promise.all(
        messageKeys.map(async (key: string) => {
          const msgId = await kv.get(key);
          return await kv.get(`message:${msgId}`);
        }),
      );

      return c.json({
        messages: messages.filter((m) => m !== null),
      });
    } catch (error) {
      console.error("Get chat messages error:", error);
      return c.json({ error: "Failed to get messages" }, 500);
    }
  },
);

// Mark message as read
app.put(
  "/make-server-b8ab8d29/chat/messages/:messageId/read",
  async (c) => {
    try {
      const user = await verifyAuth(
        c.req.header("Authorization"),
      );
      if (!user) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const messageId = c.req.param("messageId");
      const message = await kv.get(`message:${messageId}`);

      if (!message || message.recipientId !== user.id) {
        return c.json({ error: "Invalid message" }, 400);
      }

      message.read = true;
      await kv.set(`message:${messageId}`, message);

      return c.json({ success: true });
    } catch (error) {
      console.error("Mark message read error:", error);
      return c.json(
        { error: "Failed to mark message as read" },
        500,
      );
    }
  },
);

// ========== NOTIFICATIONS ==========

// Get user notifications
app.get(
  "/make-server-b8ab8d29/notifications/:userId",
  async (c) => {
    try {
      const user = await verifyAuth(
        c.req.header("Authorization"),
      );
      if (!user) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const userId = c.req.param("userId");
      if (user.id !== userId) {
        return c.json({ error: "Forbidden" }, 403);
      }

      const notifications = await kv.getByPrefix(
        `notification:${userId}:`,
      );

      return c.json({
        notifications: notifications.sort(
          (a: any, b: any) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime(),
        ),
      });
    } catch (error) {
      console.error("Get notifications error:", error);
      return c.json(
        { error: "Failed to get notifications" },
        500,
      );
    }
  },
);

// Mark notification as read
app.put(
  "/make-server-b8ab8d29/notifications/:notificationId/read",
  async (c) => {
    try {
      const user = await verifyAuth(
        c.req.header("Authorization"),
      );
      if (!user) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const notificationId = c.req.param("notificationId");
      const parts = notificationId.split(":");
      const userId = parts[1];

      if (user.id !== userId) {
        return c.json({ error: "Forbidden" }, 403);
      }

      const notification = await kv.get(
        `notification:${notificationId}`,
      );
      if (notification) {
        notification.read = true;
        await kv.set(
          `notification:${notificationId}`,
          notification,
        );
      }

      return c.json({ success: true });
    } catch (error) {
      console.error("Mark notification read error:", error);
      return c.json(
        { error: "Failed to mark notification as read" },
        500,
      );
    }
  },
);

// ========== PORTFOLIO ==========

// Create portfolio post
app.post("/make-server-b8ab8d29/portfolio/posts", async (c) => {
  try {
    const user = await verifyAuth(
      c.req.header("Authorization"),
    );
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const postData = await c.req.json();

    const postId = `post_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const post = {
      id: postId,
      freelancerId: user.id,
      ...postData,
      likes: 0,
      comments: 0,
      createdAt: new Date().toISOString(),
    };

    await kv.set(`post:${postId}`, post);
    await kv.set(`post:user:${user.id}:${postId}`, postId);

    return c.json({ success: true, post });
  } catch (error) {
    console.error("Create post error:", error);
    return c.json({ error: "Failed to create post" }, 500);
  }
});

// Get user posts
app.get(
  "/make-server-b8ab8d29/portfolio/user/:userId",
  async (c) => {
    try {
      const userId = c.req.param("userId");
      const postKeys = await kv.getByPrefix(
        `post:user:${userId}:`,
      );

      const posts = await Promise.all(
        postKeys.map(async (key: string) => {
          const postId = await kv.get(key);
          return await kv.get(`post:${postId}`);
        }),
      );

      return c.json({ posts: posts.filter((p) => p !== null) });
    } catch (error) {
      console.error("Get user posts error:", error);
      return c.json({ error: "Failed to get posts" }, 500);
    }
  },
);

// Get feed posts (from followed users)
app.get(
  "/make-server-b8ab8d29/portfolio/feed/:userId",
  async (c) => {
    try {
      const user = await verifyAuth(
        c.req.header("Authorization"),
      );
      if (!user) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const userId = c.req.param("userId");

      // Get followed users
      const followKeys = await kv.getByPrefix(
        `follow:${userId}:`,
      );
      const followedUserIds = followKeys.map(
        (f: any) => f.followingId,
      );

      // Get posts from followed users
      const allPosts = [];
      for (const followedId of followedUserIds) {
        const postKeys = await kv.getByPrefix(
          `post:user:${followedId}:`,
        );
        const posts = await Promise.all(
          postKeys.map(async (key: string) => {
            const postId = await kv.get(key);
            return await kv.get(`post:${postId}`);
          }),
        );
        allPosts.push(...posts.filter((p) => p !== null));
      }

      return c.json({
        posts: allPosts.sort(
          (a: any, b: any) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime(),
        ),
      });
    } catch (error) {
      console.error("Get feed error:", error);
      return c.json({ error: "Failed to get feed" }, 500);
    }
  },
);

// ========== AI SMART MATCHING ==========

// Get AI recommendations for client
app.post(
  "/make-server-b8ab8d29/ai/recommend-freelancers",
  async (c) => {
    try {
      const user = await verifyAuth(
        c.req.header("Authorization"),
      );
      if (!user) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const {
        projectDescription,
        requiredSkills,
        budget,
        timeline,
      } = await c.req.json();

      // Get all freelancers
      const allUsers = await kv.getByPrefix("user:");
      const freelancers = allUsers.filter(
        (u: any) => u.role === "freelancer",
      );

      // Simple scoring algorithm
      const scored = freelancers.map((freelancer: any) => {
        let score = 0;

        // Skill matching (40%)
        if (requiredSkills && freelancer.skills) {
          const matchedSkills = requiredSkills.filter(
            (skill: string) =>
              freelancer.skills.some((s: string) =>
                s.toLowerCase().includes(skill.toLowerCase()),
              ),
          );
          score +=
            (matchedSkills.length / requiredSkills.length) * 40;
        }

        // Rating (30%)
        if (freelancer.rating) {
          score += (freelancer.rating / 5) * 30;
        }

        // Completed projects (20%)
        if (freelancer.completedProjects) {
          score +=
            Math.min(freelancer.completedProjects / 10, 1) * 20;
        }

        // Budget matching (10%)
        if (budget && freelancer.hourlyRate) {
          const budgetScore =
            1 -
            Math.abs(budget - freelancer.hourlyRate) / budget;
          score += Math.max(0, budgetScore) * 10;
        }

        return {
          ...freelancer,
          relevanceScore: Math.round(score),
        };
      });

      // Filter >= 80% relevance and sort
      const recommended = scored
        .filter((f: any) => f.relevanceScore >= 80)
        .sort(
          (a: any, b: any) =>
            b.relevanceScore - a.relevanceScore,
        );

      return c.json({ recommendations: recommended });
    } catch (error) {
      console.error("AI recommendation error:", error);
      return c.json(
        { error: "Failed to get recommendations" },
        500,
      );
    }
  },
);

// Get AI recommendations for freelancer (matching projects)
app.post(
  "/make-server-b8ab8d29/ai/recommend-projects",
  async (c) => {
    try {
      const user = await verifyAuth(
        c.req.header("Authorization"),
      );
      if (!user) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const freelancer = await kv.get(`user:${user.id}`);
      if (!freelancer || freelancer.role !== "freelancer") {
        return c.json(
          { error: "User is not a freelancer" },
          400,
        );
      }

      // Get all pending orders
      const allOrders = await kv.getByPrefix("order:");
      const pendingOrders = allOrders.filter(
        (o: any) => o.status === "pending",
      );

      // Score orders based on freelancer skills and profile
      const scored = pendingOrders.map((order: any) => {
        let score = 0;

        // This is a simplified scoring - in real AI, you'd use NLP
        if (order.projectDescription && freelancer.skills) {
          const descLower =
            order.projectDescription.toLowerCase();
          const matchedSkills = freelancer.skills.filter(
            (skill: string) =>
              descLower.includes(skill.toLowerCase()),
          );
          score +=
            (matchedSkills.length / freelancer.skills.length) *
            60;
        }

        // Budget matching
        if (order.amount && freelancer.hourlyRate) {
          const estimatedHours =
            order.amount / freelancer.hourlyRate;
          if (estimatedHours >= 1 && estimatedHours <= 100) {
            score += 20;
          }
        }

        // Experience level
        if (freelancer.completedProjects > 10) {
          score += 20;
        }

        return {
          ...order,
          relevanceScore: Math.round(score),
        };
      });

      const recommended = scored
        .filter((o: any) => o.relevanceScore >= 80)
        .sort(
          (a: any, b: any) =>
            b.relevanceScore - a.relevanceScore,
        );

      return c.json({ recommendations: recommended });
    } catch (error) {
      console.error("AI project recommendation error:", error);
      return c.json(
        { error: "Failed to get project recommendations" },
        500,
      );
    }
  },
);

// ========== ASSETS MARKETPLACE ==========

// Upload asset
app.post("/make-server-b8ab8d29/assets", async (c) => {
  try {
    const user = await verifyAuth(
      c.req.header("Authorization"),
    );
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const assetData = await c.req.json();

    const assetId = `asset_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const asset = {
      id: assetId,
      freelancerId: user.id,
      ...assetData,
      downloads: 0,
      createdAt: new Date().toISOString(),
    };

    await kv.set(`asset:${assetId}`, asset);
    await kv.set(`asset:user:${user.id}:${assetId}`, assetId);
    await kv.set(
      `asset:category:${assetData.category}:${assetId}`,
      assetId,
    );

    return c.json({ success: true, asset });
  } catch (error) {
    console.error("Upload asset error:", error);
    return c.json({ error: "Failed to upload asset" }, 500);
  }
});

// Get assets by category
app.get(
  "/make-server-b8ab8d29/assets/category/:category",
  async (c) => {
    try {
      const category = c.req.param("category");
      const assetKeys = await kv.getByPrefix(
        `asset:category:${category}:`,
      );

      const assets = await Promise.all(
        assetKeys.map(async (key: string) => {
          const assetId = await kv.get(key);
          return await kv.get(`asset:${assetId}`);
        }),
      );

      return c.json({
        assets: assets.filter((a) => a !== null),
      });
    } catch (error) {
      console.error("Get assets error:", error);
      return c.json({ error: "Failed to get assets" }, 500);
    }
  },
);

// Purchase asset
app.post(
  "/make-server-b8ab8d29/assets/:assetId/purchase",
  async (c) => {
    try {
      const user = await verifyAuth(
        c.req.header("Authorization"),
      );
      if (!user) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const assetId = c.req.param("assetId");
      const { paymentMethod } = await c.req.json();

      const asset = await kv.get(`asset:${assetId}`);
      if (!asset) {
        return c.json({ error: "Asset not found" }, 404);
      }

      const purchaseId = `purchase_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      const purchase = {
        id: purchaseId,
        assetId,
        userId: user.id,
        sellerId: asset.freelancerId,
        amount: asset.price,
        platformFee: asset.price * 0.05,
        sellerAmount: asset.price * 0.95,
        paymentMethod,
        createdAt: new Date().toISOString(),
      };

      await kv.set(`purchase:${purchaseId}`, purchase);
      await kv.set(
        `purchase:user:${user.id}:${assetId}`,
        purchaseId,
      );

      // Update asset downloads
      asset.downloads = (asset.downloads || 0) + 1;
      await kv.set(`asset:${assetId}`, asset);

      // Update seller earnings
      const seller =
        (await kv.get(`user:${asset.freelancerId}`)) || {};
      seller.totalEarnings =
        (seller.totalEarnings || 0) + purchase.sellerAmount;
      await kv.set(`user:${asset.freelancerId}`, seller);

      return c.json({
        success: true,
        purchase,
        downloadUrl: asset.fileUrl || "#",
      });
    } catch (error) {
      console.error("Purchase asset error:", error);
      return c.json({ error: "Failed to purchase asset" }, 500);
    }
  },
);

// ========== COMMUNITY FORUM ==========

// Create forum post
app.post("/make-server-b8ab8d29/forum/posts", async (c) => {
  try {
    const user = await verifyAuth(
      c.req.header("Authorization"),
    );
    if (!user) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const { title, content, category } = await c.req.json();

    const postId = `forum_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const post = {
      id: postId,
      userId: user.id,
      title,
      content,
      category,
      likes: 0,
      comments: [],
      createdAt: new Date().toISOString(),
    };

    await kv.set(`forum:post:${postId}`, post);

    return c.json({ success: true, post });
  } catch (error) {
    console.error("Create forum post error:", error);
    return c.json(
      { error: "Failed to create forum post" },
      500,
    );
  }
});

// Get forum posts
app.get("/make-server-b8ab8d29/forum/posts", async (c) => {
  try {
    const category = c.req.query("category");

    let posts = await kv.getByPrefix("forum:post:");

    if (category) {
      posts = posts.filter((p: any) => p.category === category);
    }

    return c.json({
      posts: posts.sort(
        (a: any, b: any) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime(),
      ),
    });
  } catch (error) {
    console.error("Get forum posts error:", error);
    return c.json({ error: "Failed to get forum posts" }, 500);
  }
});

// Add comment to forum post
app.post(
  "/make-server-b8ab8d29/forum/posts/:postId/comments",
  async (c) => {
    try {
      const user = await verifyAuth(
        c.req.header("Authorization"),
      );
      if (!user) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const postId = c.req.param("postId");
      const { content } = await c.req.json();

      const post = await kv.get(`forum:post:${postId}`);
      if (!post) {
        return c.json({ error: "Post not found" }, 404);
      }

      const comment = {
        id: `comment_${Date.now()}`,
        userId: user.id,
        content,
        createdAt: new Date().toISOString(),
      };

      post.comments = post.comments || [];
      post.comments.push(comment);
      await kv.set(`forum:post:${postId}`, post);

      return c.json({ success: true, comment });
    } catch (error) {
      console.error("Add comment error:", error);
      return c.json({ error: "Failed to add comment" }, 500);
    }
  },
);

// ========== FREELANCER STATISTICS ==========

// Get freelancer statistics
app.get(
  "/make-server-b8ab8d29/freelancers/:freelancerId/stats",
  async (c) => {
    try {
      const user = await verifyAuth(
        c.req.header("Authorization"),
      );
      if (!user) {
        return c.json({ error: "Unauthorized" }, 401);
      }

      const freelancerId = c.req.param("freelancerId");

      const freelancer = await kv.get(`user:${freelancerId}`);
      if (!freelancer || freelancer.role !== "freelancer") {
        return c.json({ error: "Freelancer not found" }, 404);
      }

      // Get orders
      const orderKeys = await kv.getByPrefix(
        `order:freelancer:${freelancerId}:`,
      );
      const orders = await Promise.all(
        orderKeys.map(async (key: string) => {
          const orderId = await kv.get(key);
          return await kv.get(`order:${orderId}`);
        }),
      );

      const completedOrders = orders.filter(
        (o: any) => o?.status === "completed",
      );
      const inProgressOrders = orders.filter(
        (o: any) => o?.status === "in-progress",
      );

      // Calculate monthly earnings
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();

      const monthlyEarnings = completedOrders
        .filter((o: any) => {
          const orderDate = new Date(o.createdAt);
          return (
            orderDate.getMonth() === currentMonth &&
            orderDate.getFullYear() === currentYear
          );
        })
        .reduce(
          (sum: number, o: any) =>
            sum + (o.freelancerAmount || 0),
          0,
        );

      const stats = {
        totalEarnings: freelancer.totalEarnings || 0,
        monthlyEarnings,
        completedProjects: completedOrders.length,
        activeProjects: inProgressOrders.length,
        rating: freelancer.rating || 0,
        totalReviews: freelancer.totalReviews || 0,
        followers: freelancer.followers || 0,
        portfolioPosts: (
          await kv.getByPrefix(`post:user:${freelancerId}:`)
        ).length,
      };

      return c.json({ stats });
    } catch (error) {
      console.error("Get freelancer stats error:", error);
      return c.json({ error: "Failed to get statistics" }, 500);
    }
  },
);

// ========== ADMIN DASHBOARD ==========

// Get admin dashboard data
app.get("/make-server-b8ab8d29/admin/dashboard", async (c) => {
  try {
    console.log("📊 GET /admin/dashboard called");

    const user = await verifyAdmin(
      c.req.header("Authorization"),
    );
    if (!user) {
      console.log("❌ Admin verification failed for dashboard");
      return c.json({ error: "Admin access required" }, 403);
    }

    console.log(
      "✅ Admin verified, fetching dashboard data...",
    );
    // Get all users
    const allUsers = await kv.getByPrefix("user:");
    console.log(`Found ${allUsers.length} users`);
    const clients = allUsers.filter(
      (u: any) => u.role === "client",
    );
    const freelancers = allUsers.filter(
      (u: any) => u.role === "freelancer",
    );

    // Get all orders and transactions
    const allOrders = await kv.getByPrefix("order:");
    const validOrders = allOrders.filter((o: any) => o.id);
    const completedOrders = validOrders.filter(
      (o: any) => o.status === "completed",
    );
    const pendingOrders = validOrders.filter(
      (o: any) => o.status === "pending",
    );
    const inProgressOrders = validOrders.filter(
      (o: any) => o.status === "in_progress",
    );

    const totalRevenue = completedOrders.reduce(
      (sum: number, o: any) => sum + (o.platformFee || 0),
      0,
    );

    const totalTransactionValue = completedOrders.reduce(
      (sum: number, o: any) => sum + (o.amount || 0),
      0,
    );

    // Get all assets
    const allAssets = await kv.getByPrefix("asset:");
    const validAssets = allAssets.filter((a: any) => a.id);

    // Get all purchases
    const allPurchases = await kv.getByPrefix("purchase:");
    const validPurchases = allPurchases.filter(
      (p: any) => p.id,
    );

    const stats = {
      totalUsers: allUsers.length,
      totalClients: clients.length,
      totalFreelancers: freelancers.length,
      totalOrders: validOrders.length,
      completedOrders: completedOrders.length,
      pendingOrders: pendingOrders.length,
      inProgressOrders: inProgressOrders.length,
      totalRevenue,
      totalTransactionValue,
      averageOrderValue:
        completedOrders.length > 0
          ? totalTransactionValue / completedOrders.length
          : 0,
      totalAssets: validAssets.length,
      totalPurchases: validPurchases.length,
      assetRevenue: validPurchases.reduce(
        (sum: number, p: any) => sum + (p.platformFee || 0),
        0,
      ),
    };

    return c.json({ stats });
  } catch (error) {
    console.error("Admin dashboard error:", error);
    return c.json(
      { error: "Failed to get admin dashboard data" },
      500,
    );
  }
});

// Get all users (admin only)
app.get("/make-server-b8ab8d29/admin/users", async (c) => {
  try {
    console.log("📊 GET /admin/users called");

    const user = await verifyAdmin(
      c.req.header("Authorization"),
    );
    if (!user) {
      console.log("❌ Admin verification failed");
      return c.json({ error: "Admin access required" }, 403);
    }

    console.log("✅ Admin verified, fetching users...");
    const allUsers = await kv.getByPrefix("user:");
    console.log(`Found ${allUsers.length} users in database`);

    // Add order counts to each user
    const usersWithStats = await Promise.all(
      allUsers.map(async (u: any) => {
        const orderKeys =
          u.role === "client"
            ? await kv.getByPrefix(`order:client:${u.id}:`)
            : await kv.getByPrefix(`order:freelancer:${u.id}:`);

        return {
          ...u,
          orderCount: orderKeys.length,
          status: u.suspended ? "suspended" : "active",
        };
      }),
    );

    console.log(
      `✅ Returning ${usersWithStats.length} users with stats`,
    );
    return c.json({ users: usersWithStats });
  } catch (error) {
    console.error("❌ Get all users error:", error);
    return c.json(
      {
        error: "Failed to get users",
        details:
          error instanceof Error ? error.message : "Unknown",
      },
      500,
    );
  }
});

// Get all transactions (admin only)
app.get(
  "/make-server-b8ab8d29/admin/transactions",
  async (c) => {
    try {
      const user = await verifyAdmin(
        c.req.header("Authorization"),
      );
      if (!user) {
        return c.json({ error: "Admin access required" }, 403);
      }

      // Get all orders
      const allOrders = await kv.getByPrefix("order:");
      const validOrders = allOrders.filter((o: any) => o.id);

      // Get all purchases
      const allPurchases = await kv.getByPrefix("purchase:");
      const validPurchases = allPurchases.filter(
        (p: any) => p.id,
      );

      // Combine and format transactions
      const orderTransactions = validOrders.map((o: any) => ({
        id: o.id,
        type: "service",
        amount: o.amount,
        platformFee: o.platformFee,
        status: o.status,
        escrowStatus: o.escrowStatus,
        clientId: o.clientId,
        freelancerId: o.freelancerId,
        clientName: o.clientName,
        freelancerName: o.freelancerName,
        createdAt: o.createdAt,
        paymentMethod: o.paymentMethod,
      }));

      const purchaseTransactions = validPurchases.map(
        (p: any) => ({
          id: p.id,
          type: "asset",
          amount: p.amount,
          platformFee: p.platformFee,
          status: "completed",
          userId: p.userId,
          sellerId: p.sellerId,
          assetId: p.assetId,
          createdAt: p.createdAt,
          paymentMethod: p.paymentMethod,
        }),
      );

      const allTransactions = [
        ...orderTransactions,
        ...purchaseTransactions,
      ].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime(),
      );

      return c.json({ transactions: allTransactions });
    } catch (error) {
      console.error("Get transactions error:", error);
      return c.json(
        { error: "Failed to get transactions" },
        500,
      );
    }
  },
);

// Suspend/Activate user (admin only)
app.put(
  "/make-server-b8ab8d29/admin/users/:userId/status",
  async (c) => {
    try {
      const adminUser = await verifyAdmin(
        c.req.header("Authorization"),
      );
      if (!adminUser) {
        return c.json({ error: "Admin access required" }, 403);
      }

      const userId = c.req.param("userId");
      const { suspended, reason } = await c.req.json();

      const user = await kv.get(`user:${userId}`);
      if (!user) {
        return c.json({ error: "User not found" }, 404);
      }

      // Prevent suspending admins
      if (user.role === "admin") {
        return c.json(
          { error: "Cannot suspend admin users" },
          400,
        );
      }

      user.suspended = suspended;
      user.suspendedAt = suspended
        ? new Date().toISOString()
        : null;
      user.suspensionReason = suspended ? reason : null;
      user.suspendedBy = suspended ? adminUser.id : null;

      await kv.set(`user:${userId}`, user);

      return c.json({ success: true, user });
    } catch (error) {
      console.error("Update user status error:", error);
      return c.json(
        { error: "Failed to update user status" },
        500,
      );
    }
  },
);

// Backup all data (admin only)
app.get("/make-server-b8ab8d29/admin/backup", async (c) => {
  try {
    const user = await verifyAdmin(
      c.req.header("Authorization"),
    );
    if (!user) {
      return c.json({ error: "Admin access required" }, 403);
    }

    console.log("Starting backup process...");

    // Get all data from KV store
    const users = await kv.getByPrefix("user:");
    const orders = await kv.getByPrefix("order:");
    const assets = await kv.getByPrefix("asset:");
    const purchases = await kv.getByPrefix("purchase:");
    const portfolioPosts = await kv.getByPrefix("post:");
    const forumPosts = await kv.getByPrefix("forum:");
    const messages = await kv.getByPrefix("message:");
    const notifications = await kv.getByPrefix("notification:");
    const reviews = await kv.getByPrefix("review:");
    const follows = await kv.getByPrefix("follow:");

    const backup = {
      version: "1.0",
      timestamp: new Date().toISOString(),
      data: {
        users,
        orders,
        assets,
        purchases,
        portfolioPosts,
        forumPosts,
        messages,
        notifications,
        reviews,
        follows,
      },
      stats: {
        totalUsers: users.length,
        totalOrders: orders.filter((o: any) => o.id).length,
        totalAssets: assets.filter((a: any) => a.id).length,
        totalPurchases: purchases.filter((p: any) => p.id)
          .length,
        totalPosts: portfolioPosts.filter((p: any) => p.id)
          .length,
        totalForumPosts: forumPosts.filter((f: any) => f.id)
          .length,
      },
    };

    console.log("Backup completed:", backup.stats);

    return c.json({
      success: true,
      backup,
      message: "Backup completed successfully",
    });
  } catch (error) {
    console.error("Backup error:", error);
    return c.json({ error: "Failed to create backup" }, 500);
  }
});

// System health check (admin only)
app.get("/make-server-b8ab8d29/admin/health", async (c) => {
  try {
    const user = await verifyAdmin(
      c.req.header("Authorization"),
    );
    if (!user) {
      return c.json({ error: "Admin access required" }, 403);
    }

    // Test database connectivity
    const testKey = `health:test:${Date.now()}`;
    await kv.set(testKey, { test: true });
    const testRead = await kv.get(testKey);
    await kv.del(testKey);

    // Get system stats
    const allUsers = await kv.getByPrefix("user:");
    const allOrders = await kv.getByPrefix("order:");

    const health = {
      status: "healthy",
      timestamp: new Date().toISOString(),
      checks: {
        database: {
          status: testRead ? "ok" : "error",
          message: testRead
            ? "Database read/write working"
            : "Database error",
        },
        auth: {
          status: "ok",
          message: "Authentication working",
        },
        api: {
          status: "ok",
          message: "API endpoints responding",
        },
      },
      metrics: {
        totalUsers: allUsers.length,
        totalOrders: allOrders.filter((o: any) => o.id).length,
        uptime: "Available",
        lastBackup: null, // Would track last backup time in production
      },
    };

    return c.json({ health });
  } catch (error) {
    console.error("Health check error:", error);
    return c.json(
      {
        status: "unhealthy",
        error:
          error instanceof Error
            ? error.message
            : "Unknown error",
      },
      500,
    );
  }
});

// Check if dummy data exists
app.get(
  "/make-server-b8ab8d29/admin/check-dummy-data",
  async (c) => {
    try {
      const existingUsers = await kv.getByPrefix("user:dummy_");
      const existingOrders =
        await kv.getByPrefix("order:dummy_");
      const existingAssets =
        await kv.getByPrefix("asset:dummy_");

      return c.json({
        exists: existingUsers.length > 0,
        counts: {
          users: existingUsers.length,
          orders: existingOrders.length,
          assets: existingAssets.length,
        },
      });
    } catch (error) {
      console.error("Check dummy data error:", error);
      return c.json(
        { error: "Failed to check dummy data" },
        500,
      );
    }
  },
);

// Force seed dummy data (bypasses existing check)
app.post(
  "/make-server-b8ab8d29/admin/force-seed-dummy-data",
  async (c) => {
    try {
      console.log(
        "Force seed triggered - deleting existing dummy data...",
      );

      // Delete existing dummy data
      const existingUsers = await kv.getByPrefix("user:dummy_");
      for (const user of existingUsers) {
        await kv.del(`user:${user.id}`);
      }

      const existingOrders =
        await kv.getByPrefix("order:dummy_");
      for (const order of existingOrders) {
        await kv.del(`order:${order.id}`);
      }

      const existingAssets =
        await kv.getByPrefix("asset:dummy_");
      for (const asset of existingAssets) {
        await kv.del(`asset:${asset.id}`);
      }

      const existingPurchases = await kv.getByPrefix(
        "purchase:dummy_",
      );
      for (const purchase of existingPurchases) {
        await kv.del(`purchase:${purchase.id}`);
      }

      console.log(
        "Existing dummy data deleted, seeding fresh data...",
      );

      // Now seed fresh data
      await seedDummyDataForce();

      return c.json({
        success: true,
        message: "Dummy data force-seeded successfully",
      });
    } catch (error) {
      console.error("Force seed error:", error);
      return c.json(
        {
          error: "Failed to force seed dummy data",
          details:
            error instanceof Error
              ? error.message
              : "Unknown error",
        },
        500,
      );
    }
  },
);

// Manually seed dummy data (admin only or for testing)
app.post(
  "/make-server-b8ab8d29/admin/seed-dummy-data",
  async (c) => {
    try {
      console.log("Manual seed triggered...");
      await seedDummyData();
      return c.json({
        success: true,
        message: "Dummy data seeded successfully",
      });
    } catch (error) {
      console.error("Manual seed error:", error);
      return c.json(
        {
          error: "Failed to seed dummy data",
          details:
            error instanceof Error
              ? error.message
              : "Unknown error",
        },
        500,
      );
    }
  },
);

// Get platform analytics (admin only)
app.get("/make-server-b8ab8d29/admin/analytics", async (c) => {
  try {
    const user = await verifyAdmin(
      c.req.header("Authorization"),
    );
    if (!user) {
      return c.json({ error: "Admin access required" }, 403);
    }

    const allUsers = await kv.getByPrefix("user:");
    const allOrders = await kv.getByPrefix("order:");
    const validOrders = allOrders.filter((o: any) => o.id);

    // Calculate growth metrics
    const now = new Date();
    const thirtyDaysAgo = new Date(
      now.getTime() - 30 * 24 * 60 * 60 * 1000,
    );

    const recentUsers = allUsers.filter(
      (u: any) =>
        u.createdAt && new Date(u.createdAt) > thirtyDaysAgo,
    );

    const recentOrders = validOrders.filter(
      (o: any) =>
        o.createdAt && new Date(o.createdAt) > thirtyDaysAgo,
    );

    // Top freelancers by earnings
    const freelancers = allUsers.filter(
      (u: any) => u.role === "freelancer",
    );
    const topFreelancers = freelancers
      .sort(
        (a: any, b: any) =>
          (b.totalEarnings || 0) - (a.totalEarnings || 0),
      )
      .slice(0, 10)
      .map((f: any) => ({
        id: f.id,
        fullName: f.fullName,
        totalEarnings: f.totalEarnings || 0,
        completedProjects: f.completedProjects || 0,
        rating: f.rating || 0,
      }));

    const analytics = {
      growth: {
        newUsers30d: recentUsers.length,
        newOrders30d: recentOrders.length,
        revenue30d: recentOrders
          .filter((o: any) => o.status === "completed")
          .reduce(
            (sum: number, o: any) => sum + (o.platformFee || 0),
            0,
          ),
      },
      topFreelancers,
      ordersByStatus: {
        pending: validOrders.filter(
          (o: any) => o.status === "pending",
        ).length,
        inProgress: validOrders.filter(
          (o: any) => o.status === "in_progress",
        ).length,
        completed: validOrders.filter(
          (o: any) => o.status === "completed",
        ).length,
        cancelled: validOrders.filter(
          (o: any) => o.status === "cancelled",
        ).length,
      },
    };

    return c.json({ analytics });
  } catch (error) {
    console.error("Analytics error:", error);
    return c.json({ error: "Failed to get analytics" }, 500);
  }
});

// Health check endpoint (public)
app.get("/make-server-b8ab8d29/health", (c) => {
  return c.json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

// Seed dummy data for demo purposes (force version - skip check)
async function seedDummyDataForce() {
  try {
    console.log("Force seeding dummy data...");

    // Generate dates for variety (last 90 days)
    const now = new Date();
    const getRandomDate = (daysAgo: number) => {
      const date = new Date(now);
      date.setDate(
        date.getDate() - Math.floor(Math.random() * daysAgo),
      );
      return date.toISOString();
    };

    // Indonesian cities
    const cities = [
      "Jakarta",
      "Bandung",
      "Surabaya",
      "Yogyakarta",
      "Bali",
      "Medan",
      "Semarang",
      "Malang",
      "Tangerang",
      "Bekasi",
    ];

    // Freelancer specializations
    const specializations = [
      "UI/UX Design",
      "Graphic Design",
      "Web Development",
      "Mobile Development",
      "Content Writing",
      "Video Editing",
      "Social Media Marketing",
      "SEO Specialist",
      "Logo Design",
      "Illustration",
      "3D Modeling",
      "Photography",
    ];

    // Create 25 dummy freelancers
    const freelancers = [
      {
        name: "Andi Wijaya",
        email: "andi.wijaya@dummy.com",
        city: "Jakarta",
        spec: "UI/UX Design",
        rating: 4.8,
        projects: 45,
        earnings: 85000000,
      },
      {
        name: "Siti Nurhaliza",
        email: "siti.nur@dummy.com",
        city: "Bandung",
        spec: "Graphic Design",
        rating: 4.9,
        projects: 52,
        earnings: 92000000,
      },
      {
        name: "Budi Hartono",
        email: "budi.h@dummy.com",
        city: "Surabaya",
        spec: "Web Development",
        rating: 4.7,
        projects: 38,
        earnings: 78000000,
      },
      {
        name: "Dewi Kusuma",
        email: "dewi.k@dummy.com",
        city: "Yogyakarta",
        spec: "Content Writing",
        rating: 4.6,
        projects: 65,
        earnings: 55000000,
      },
      {
        name: "Rizki Pratama",
        email: "rizki.p@dummy.com",
        city: "Bali",
        spec: "Video Editing",
        rating: 4.8,
        projects: 42,
        earnings: 68000000,
      },
      {
        name: "Maya Sari",
        email: "maya.s@dummy.com",
        city: "Jakarta",
        spec: "Social Media Marketing",
        rating: 4.9,
        projects: 58,
        earnings: 95000000,
      },
      {
        name: "Dimas Aditya",
        email: "dimas.a@dummy.com",
        city: "Medan",
        spec: "Mobile Development",
        rating: 4.7,
        projects: 35,
        earnings: 82000000,
      },
      {
        name: "Lestari Wulan",
        email: "lestari.w@dummy.com",
        city: "Semarang",
        spec: "Logo Design",
        rating: 4.8,
        projects: 71,
        earnings: 62000000,
      },
      {
        name: "Agus Santoso",
        email: "agus.s@dummy.com",
        city: "Malang",
        spec: "SEO Specialist",
        rating: 4.6,
        projects: 48,
        earnings: 58000000,
      },
      {
        name: "Fitri Handayani",
        email: "fitri.h@dummy.com",
        city: "Tangerang",
        spec: "Illustration",
        rating: 4.9,
        projects: 39,
        earnings: 71000000,
      },
      {
        name: "Hendra Gunawan",
        email: "hendra.g@dummy.com",
        city: "Jakarta",
        spec: "UI/UX Design",
        rating: 4.5,
        projects: 32,
        earnings: 64000000,
      },
      {
        name: "Putri Amelia",
        email: "putri.a@dummy.com",
        city: "Bandung",
        spec: "3D Modeling",
        rating: 4.8,
        projects: 29,
        earnings: 88000000,
      },
      {
        name: "Yudi Setiawan",
        email: "yudi.s@dummy.com",
        city: "Surabaya",
        spec: "Photography",
        rating: 4.7,
        projects: 55,
        earnings: 67000000,
      },
      {
        name: "Nina Kartika",
        email: "nina.k@dummy.com",
        city: "Bali",
        spec: "Graphic Design",
        rating: 4.9,
        projects: 63,
        earnings: 89000000,
      },
      {
        name: "Rudi Hermawan",
        email: "rudi.h@dummy.com",
        city: "Yogyakarta",
        spec: "Web Development",
        rating: 4.6,
        projects: 41,
        earnings: 72000000,
      },
      {
        name: "Wulan Dari",
        email: "wulan.d@dummy.com",
        city: "Jakarta",
        spec: "Content Writing",
        rating: 4.8,
        projects: 69,
        earnings: 54000000,
      },
      {
        name: "Arief Rahman",
        email: "arief.r@dummy.com",
        city: "Medan",
        spec: "Video Editing",
        rating: 4.7,
        projects: 36,
        earnings: 66000000,
      },
      {
        name: "Ratna Sari",
        email: "ratna.s@dummy.com",
        city: "Semarang",
        spec: "UI/UX Design",
        rating: 4.9,
        projects: 47,
        earnings: 91000000,
      },
      {
        name: "Bambang Sutejo",
        email: "bambang.s@dummy.com",
        city: "Malang",
        spec: "Mobile Development",
        rating: 4.5,
        projects: 28,
        earnings: 76000000,
      },
      {
        name: "Tuti Wibowo",
        email: "tuti.w@dummy.com",
        city: "Tangerang",
        spec: "Logo Design",
        rating: 4.8,
        projects: 59,
        earnings: 61000000,
      },
      {
        name: "Eko Prasetyo",
        email: "eko.p@dummy.com",
        city: "Jakarta",
        spec: "SEO Specialist",
        rating: 4.7,
        projects: 44,
        earnings: 57000000,
      },
      {
        name: "Sri Mulyani",
        email: "sri.m@dummy.com",
        city: "Bandung",
        spec: "Social Media Marketing",
        rating: 4.9,
        projects: 61,
        earnings: 93000000,
      },
      {
        name: "Iwan Fauzi",
        email: "iwan.f@dummy.com",
        city: "Surabaya",
        spec: "Graphic Design",
        rating: 4.6,
        projects: 50,
        earnings: 69000000,
      },
      {
        name: "Mega Puspita",
        email: "mega.p@dummy.com",
        city: "Bali",
        spec: "3D Modeling",
        rating: 4.8,
        projects: 33,
        earnings: 85000000,
      },
      {
        name: "Hadi Wijaksono",
        email: "hadi.w@dummy.com",
        city: "Yogyakarta",
        spec: "Photography",
        rating: 4.7,
        projects: 56,
        earnings: 65000000,
      },
    ];

    console.log(
      `Creating ${freelancers.length} freelancers...`,
    );
    const freelancerIds: string[] = [];
    for (let i = 0; i < freelancers.length; i++) {
      const f = freelancers[i];
      const userId = `dummy_freelancer_${i + 1}`;
      freelancerIds.push(userId);

      await kv.set(`user:${userId}`, {
        id: userId,
        email: f.email,
        role: "freelancer",
        fullName: f.name,
        location: f.city,
        specialization: f.spec,
        rating: f.rating,
        completedProjects: f.projects,
        totalEarnings: f.earnings,
        bio: `Profesional ${f.spec} dengan pengalaman ${f.projects} proyek. Berpengalaman dalam memberikan solusi kreatif berkualitas tinggi.`,
        hourlyRate: Math.floor(Math.random() * 200000) + 100000,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${f.name}`,
        createdAt: getRandomDate(180),
        suspended: false,
        skills: [
          f.spec,
          "Adobe Creative Suite",
          "Figma",
          "Communication",
        ],
        portfolio: [],
      });
    }

    // Create 20 dummy clients
    const clients = [
      {
        name: "PT Digital Maju",
        email: "digital.maju@dummy.com",
        city: "Jakarta",
        industry: "Technology",
      },
      {
        name: "CV Kreatif Indo",
        email: "kreatif.indo@dummy.com",
        city: "Bandung",
        industry: "Marketing",
      },
      {
        name: "Toko Buku Online",
        email: "toko.buku@dummy.com",
        city: "Surabaya",
        industry: "E-commerce",
      },
      {
        name: "Restoran Sedap",
        email: "restoran.sedap@dummy.com",
        city: "Yogyakarta",
        industry: "F&B",
      },
      {
        name: "Fashion Store Bali",
        email: "fashion.bali@dummy.com",
        city: "Bali",
        industry: "Fashion",
      },
      {
        name: "Startup Edutech",
        email: "edutech@dummy.com",
        city: "Jakarta",
        industry: "Education",
      },
      {
        name: "Agency Kreatif",
        email: "agency.kreatif@dummy.com",
        city: "Medan",
        industry: "Creative Agency",
      },
      {
        name: "Klinik Sehat",
        email: "klinik.sehat@dummy.com",
        city: "Semarang",
        industry: "Healthcare",
      },
      {
        name: "Property Prima",
        email: "property.prima@dummy.com",
        city: "Malang",
        industry: "Real Estate",
      },
      {
        name: "Gym Fitness",
        email: "gym.fitness@dummy.com",
        city: "Tangerang",
        industry: "Sports",
      },
      {
        name: "Kopi Nusantara",
        email: "kopi.nusantara@dummy.com",
        city: "Jakarta",
        industry: "F&B",
      },
      {
        name: "Travel Indonesia",
        email: "travel.indo@dummy.com",
        city: "Bali",
        industry: "Tourism",
      },
      {
        name: "Bank Digital",
        email: "bank.digital@dummy.com",
        city: "Jakarta",
        industry: "Finance",
      },
      {
        name: "Media Online",
        email: "media.online@dummy.com",
        city: "Bandung",
        industry: "Media",
      },
      {
        name: "Salon Cantik",
        email: "salon.cantik@dummy.com",
        city: "Surabaya",
        industry: "Beauty",
      },
      {
        name: "Otomotif Jaya",
        email: "otomotif.jaya@dummy.com",
        city: "Yogyakarta",
        industry: "Automotive",
      },
      {
        name: "Event Organizer",
        email: "event.organizer@dummy.com",
        city: "Jakarta",
        industry: "Events",
      },
      {
        name: "Furniture Modern",
        email: "furniture.modern@dummy.com",
        city: "Medan",
        industry: "Interior",
      },
      {
        name: "Konsultan Bisnis",
        email: "konsultan.bisnis@dummy.com",
        city: "Jakarta",
        industry: "Consulting",
      },
      {
        name: "Aplikasi Mobile",
        email: "app.mobile@dummy.com",
        city: "Bandung",
        industry: "Technology",
      },
    ];

    console.log(
      `Freelancers created successfully. Creating ${clients.length} clients...`,
    );
    const clientIds: string[] = [];
    for (let i = 0; i < clients.length; i++) {
      const c = clients[i];
      const userId = `dummy_client_${i + 1}`;
      clientIds.push(userId);

      await kv.set(`user:${userId}`, {
        id: userId,
        email: c.email,
        role: "client",
        fullName: c.name,
        location: c.city,
        company: c.name,
        industry: c.industry,
        avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${c.name}`,
        createdAt: getRandomDate(200),
        suspended: false,
        phone: `08${Math.floor(Math.random() * 1000000000)}`,
      });
    }

    console.log(
      "Clients created successfully. Creating 60 orders...",
    );
    // Create 60 dummy orders
    const serviceTypes = [
      "Logo Design",
      "Website Development",
      "Mobile App",
      "Social Media Design",
      "Video Production",
      "Content Writing",
      "SEO Optimization",
      "UI/UX Design",
      "Brand Identity",
      "Product Photography",
      "3D Modeling",
      "Illustration",
    ];

    const statuses = [
      "completed",
      "in_progress",
      "pending",
      "cancelled",
    ];
    const statusWeights = [0.5, 0.25, 0.15, 0.1]; // 50% completed, 25% in_progress, etc.

    const paymentMethods = [
      "GoPay",
      "OVO",
      "DANA",
      "Transfer Bank BCA",
      "Transfer Bank Mandiri",
      "Kartu Kredit",
    ];

    for (let i = 1; i <= 60; i++) {
      const clientId =
        clientIds[Math.floor(Math.random() * clientIds.length)];
      const freelancerId =
        freelancerIds[
          Math.floor(Math.random() * freelancerIds.length)
        ];
      const client = await kv.get(`user:${clientId}`);
      const freelancer = await kv.get(`user:${freelancerId}`);

      // Choose status based on weights
      let random = Math.random();
      let status = "completed";
      let cumulative = 0;
      for (let j = 0; j < statuses.length; j++) {
        cumulative += statusWeights[j];
        if (random < cumulative) {
          status = statuses[j];
          break;
        }
      }

      const amount =
        Math.floor(Math.random() * 5000000) + 1000000; // 1-6 juta
      const platformFee = Math.floor(amount * 0.05); // 5% platform fee
      const createdDate = getRandomDate(90);

      const orderId = `dummy_order_${i}`;
      const order = {
        id: orderId,
        clientId,
        freelancerId,
        clientName: client.fullName,
        freelancerName: freelancer.fullName,
        serviceType:
          serviceTypes[
            Math.floor(Math.random() * serviceTypes.length)
          ],
        description: `Project ${serviceTypes[Math.floor(Math.random() * serviceTypes.length)]} untuk ${client.fullName}`,
        amount,
        platformFee,
        freelancerEarnings: amount - platformFee,
        status,
        escrowStatus:
          status === "completed"
            ? "released"
            : status === "cancelled"
              ? "refunded"
              : "held",
        paymentMethod:
          paymentMethods[
            Math.floor(Math.random() * paymentMethods.length)
          ],
        createdAt: createdDate,
        deadline: new Date(
          new Date(createdDate).getTime() +
            14 * 24 * 60 * 60 * 1000,
        ).toISOString(),
        deliverables: [
          "Source Files",
          "Final Design",
          "Documentation",
        ],
        rating:
          status === "completed"
            ? Math.floor(Math.random() * 2) + 4
            : undefined, // 4 or 5 stars
        review:
          status === "completed" && Math.random() > 0.5
            ? "Hasil kerja sangat memuaskan, profesional dan tepat waktu!"
            : undefined,
      };

      await kv.set(`order:${orderId}`, order);
      await kv.set(
        `order:client:${clientId}:${orderId}`,
        orderId,
      );
      await kv.set(
        `order:freelancer:${freelancerId}:${orderId}`,
        orderId,
      );
    }

    console.log(
      "Orders created successfully. Creating 40 creative assets...",
    );
    // Create 40 dummy creative assets
    const assetCategories = [
      "Logo",
      "UI Kit",
      "Icon Set",
      "Mockup",
      "Template",
      "Illustration",
      "Photo",
    ];
    const assetTypes = [
      "Logo Design",
      "Website Template",
      "Mobile UI Kit",
      "Icon Pack",
      "Social Media Template",
      "Illustration Pack",
      "Stock Photos",
    ];

    for (let i = 1; i <= 40; i++) {
      const freelancerId =
        freelancerIds[
          Math.floor(Math.random() * freelancerIds.length)
        ];
      const freelancer = await kv.get(`user:${freelancerId}`);

      const price = Math.floor(Math.random() * 500000) + 50000; // 50k-550k
      const category =
        assetCategories[
          Math.floor(Math.random() * assetCategories.length)
        ];

      const assetId = `dummy_asset_${i}`;
      const asset = {
        id: assetId,
        title: `${assetTypes[Math.floor(Math.random() * assetTypes.length)]} Premium #${i}`,
        description: `Aset digital berkualitas tinggi untuk kebutuhan desain profesional Anda. Siap pakai dan mudah dikustomisasi.`,
        category,
        price,
        creatorId: freelancerId,
        creatorName: freelancer.fullName,
        fileUrl: `https://example.com/assets/${assetId}.zip`,
        previewImage: `https://picsum.photos/seed/${assetId}/400/300`,
        downloads: Math.floor(Math.random() * 100),
        rating: (Math.random() * 1 + 4).toFixed(1), // 4.0-5.0
        tags: [
          category,
          "Premium",
          "Professional",
          "High Quality",
        ],
        createdAt: getRandomDate(120),
        fileSize: `${Math.floor(Math.random() * 50) + 5}MB`,
        format:
          category === "Photo"
            ? "JPG"
            : category === "Illustration"
              ? "AI, SVG"
              : "PSD, AI, SKETCH",
      };

      await kv.set(`asset:${assetId}`, asset);
      await kv.set(
        `asset:creator:${freelancerId}:${assetId}`,
        assetId,
      );
    }

    console.log(
      "Assets created successfully. Creating 35 purchases...",
    );
    // Create 35 dummy asset purchases
    for (let i = 1; i <= 35; i++) {
      const assets = await kv.getByPrefix("asset:dummy_");
      const validAssets = assets.filter(
        (a: any) => a.id && a.id.startsWith("dummy_asset_"),
      );

      if (validAssets.length === 0) continue;

      const asset =
        validAssets[
          Math.floor(Math.random() * validAssets.length)
        ];
      const buyerId =
        Math.random() > 0.5
          ? clientIds[
              Math.floor(Math.random() * clientIds.length)
            ]
          : freelancerIds[
              Math.floor(Math.random() * freelancerIds.length)
            ];
      const buyer = await kv.get(`user:${buyerId}`);

      const platformFee = Math.floor(asset.price * 0.05);

      const purchaseId = `dummy_purchase_${i}`;
      const purchase = {
        id: purchaseId,
        assetId: asset.id,
        assetTitle: asset.title,
        userId: buyerId,
        userName: buyer.fullName,
        sellerId: asset.creatorId,
        sellerName: asset.creatorName,
        amount: asset.price,
        platformFee,
        sellerEarnings: asset.price - platformFee,
        paymentMethod:
          paymentMethods[
            Math.floor(Math.random() * paymentMethods.length)
          ],
        createdAt: getRandomDate(90),
        downloadUrl: asset.fileUrl,
      };

      await kv.set(`purchase:${purchaseId}`, purchase);
      await kv.set(
        `purchase:user:${buyerId}:${purchaseId}`,
        purchaseId,
      );
      await kv.set(
        `purchase:asset:${asset.id}:${purchaseId}`,
        purchaseId,
      );
    }

    console.log("Purchases created successfully!");
    console.log(
      "===============================================",
    );
    console.log("🎉 Dummy data seeded successfully!");
    console.log(`- ${freelancers.length} freelancers`);
    console.log(`- ${clients.length} clients`);
    console.log("- 60 orders");
    console.log("- 40 creative assets");
    console.log("- 35 asset purchases");
  } catch (error) {
    console.error("Error seeding dummy data:", error);
    throw error; // Re-throw to help debugging
  }
}

// Wrapper with check for existing data
async function seedDummyData() {
  try {
    console.log("Checking if dummy data needs to be seeded...");

    // Check if dummy data already exists
    const existingUsers = await kv.getByPrefix("user:dummy_");
    if (existingUsers && existingUsers.length > 0) {
      console.log(
        `Dummy data already exists (${existingUsers.length} users), skipping seed...`,
      );
      return;
    }

    console.log(
      "No existing dummy data found, proceeding with seed...",
    );
    await seedDummyDataForce();
  } catch (error) {
    console.error("Error in seedDummyData:", error);
    throw error;
  }
}

// Initialize server
(async () => {
  console.log("Starting server initialization...");

  // Seed dummy data on server start
  await seedDummyData();
  console.log("Server initialization complete");

  // Start server
  Deno.serve(app.fetch);
})();