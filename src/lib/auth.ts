import { db } from '@/lib/db';

// Check auth mode
const AUTH_MODE = process.env.AUTH_MODE || 'skip';

export interface AuthUser {
  id: string;
  clerkId: string;
  email: string;
  name: string | null;
  role: string;
}

// Get the current authenticated user
export async function getAuthUser(): Promise<AuthUser | null> {
  try {
    // In skip mode, return a development user
    if (AUTH_MODE === 'skip') {
      // Check if dev user exists
      let devUser = await db.user.findFirst({
        where: { clerkId: 'dev-user' },
      });

      if (!devUser) {
        // Create development user
        devUser = await db.user.create({
          data: {
            clerkId: 'dev-user',
            email: 'dev@brightstar.bh',
            name: 'Development User',
            role: 'admin',
            lastLoginAt: new Date(),
          },
        });
      } else {
        // Update last login
        await db.user.update({
          where: { id: devUser.id },
          data: { lastLoginAt: new Date() },
        });
      }

      return {
        id: devUser.id,
        clerkId: devUser.clerkId,
        email: devUser.email,
        name: devUser.name,
        role: devUser.role,
      };
    }

    // In Clerk mode, use Clerk authentication
    try {
      const { auth, currentUser } = await import('@clerk/nextjs/server');
      const { userId } = await auth();
      
      if (!userId) {
        return null;
      }

      const clerkUser = await currentUser();
      
      if (!clerkUser) {
        return null;
      }

      // Check if user exists in our database
      let dbUser = await db.user.findUnique({
        where: { clerkId: userId },
      });

      // Create user if doesn't exist
      if (!dbUser) {
        dbUser = await db.user.create({
          data: {
            clerkId: userId,
            email: clerkUser.emailAddresses[0]?.emailAddress || '',
            name: `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() || null,
            role: 'user',
            lastLoginAt: new Date(),
          },
        });
      } else {
        // Update last login
        await db.user.update({
          where: { id: dbUser.id },
          data: { lastLoginAt: new Date() },
        });
      }

      return {
        id: dbUser.id,
        clerkId: dbUser.clerkId,
        email: dbUser.email,
        name: dbUser.name,
        role: dbUser.role,
      };
    } catch (clerkError) {
      console.warn('Clerk auth failed, falling back to dev mode:', clerkError);
      // Fallback to development user
      let devUser = await db.user.findFirst({
        where: { clerkId: 'dev-user' },
      });

      if (!devUser) {
        devUser = await db.user.create({
          data: {
            clerkId: 'dev-user',
            email: 'dev@brightstar.bh',
            name: 'Development User',
            role: 'admin',
            lastLoginAt: new Date(),
          },
        });
      }

      return {
        id: devUser.id,
        clerkId: devUser.clerkId,
        email: devUser.email,
        name: devUser.name,
        role: devUser.role,
      };
    }
  } catch (error) {
    console.error('Error getting auth user:', error);
    return null;
  }
}

// Check if user is authenticated
export async function isAuthenticated(): Promise<boolean> {
  if (AUTH_MODE === 'skip') {
    return true;
  }

  try {
    const { auth } = await import('@clerk/nextjs/server');
    const { userId } = await auth();
    return !!userId;
  } catch {
    return true; // Fallback to true in skip mode
  }
}

// Check if user has a specific role
export async function hasRole(requiredRole: string): Promise<boolean> {
  const user = await getAuthUser();
  return user?.role === requiredRole;
}

// Get user ID for database operations
export async function getUserId(): Promise<string | null> {
  const user = await getAuthUser();
  return user?.id || null;
}

// Update user role (admin only)
export async function updateUserRole(userId: string, newRole: string, adminId: string): Promise<boolean> {
  try {
    // Check if the requester is an admin
    const adminUser = await db.user.findUnique({
      where: { id: adminId },
    });

    if (!adminUser || adminUser.role !== 'admin') {
      return false;
    }

    await db.user.update({
      where: { id: userId },
      data: { role: newRole },
    });

    return true;
  } catch (error) {
    console.error('Error updating user role:', error);
    return false;
  }
}

// Create audit log entry
export async function createAuditLog(
  action: string,
  entityType: string,
  entityId: string | undefined,
  userId: string | undefined,
  details?: Record<string, unknown>,
  ipAddress?: string,
  userAgent?: string
): Promise<void> {
  try {
    await db.auditLog.create({
      data: {
        userId,
        action,
        entityType,
        entityId,
        details: details ? JSON.stringify(details) : null,
        ipAddress,
        userAgent,
      },
    });
  } catch (error) {
    console.error('Error creating audit log:', error);
  }
}
