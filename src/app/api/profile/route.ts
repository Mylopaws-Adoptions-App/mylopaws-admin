import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { db } from '@/server/db';
import type { UpdateUserProfilePayload } from '@/types';

export async function GET() {
    try {
        const { userId } = await auth();

        if (!userId) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const user = await db.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                email: true,
                imageUrl: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        if (!user) {
            return new NextResponse('User not found', { status: 404 });
        }

        return NextResponse.json(user);
    } catch (error) {
        console.error('[PROFILE_GET]', error);
        return new NextResponse('Internal error', { status: 500 });
    }
}

export async function PATCH(req: Request) {
    try {
        const { userId } = await auth();

        if (!userId) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const body = await req.json() as UpdateUserProfilePayload;
        const { name, imageUrl } = body;

        if (!name) {
            return new NextResponse('Name is required', { status: 400 });
        }

        // Check if user exists
        const existingUser = await db.user.findUnique({
            where: { id: userId },
        });

        if (!existingUser) {
            return new NextResponse('User not found', { status: 404 });
        }

        // Update user profile
        const updatedUser = await db.user.update({
            where: { id: userId },
            data: {
                name,
                imageUrl,
            },
        });

        return NextResponse.json(updatedUser);
    } catch (error) {
        console.error('[PROFILE_PATCH]', error);
        return new NextResponse('Internal error', { status: 500 });
    }
}