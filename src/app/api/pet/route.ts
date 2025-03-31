import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { db } from '@/server/db';
import type { CreatePetPayload } from '@/types';

export async function POST(req: Request) {
    try {
        const { userId } = await auth();

        if (!userId) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const body = await req.json() as CreatePetPayload;
        const {
            name,
            imageUrl,
            petType,
            petBreed,
            age,
            colour,
            sex,
            weight,
            vaccination,
            neutered,
            disability,
            medicalConditions,
            bio
        } = body;

        if (!name || !petType) {
            return new NextResponse('Name and pet type are required', { status: 400 });
        }

        // Check if user exists
        const existingUser = await db.user.findUnique({
            where: { id: userId },
        });

        if (!existingUser) {
            return new NextResponse('User not found', { status: 404 });
        }

        // Create pet
        const pet = await db.pet.create({
            data: {
                name,
                imageUrl,
                petType,
                petBreed,
                age,
                colour,
                sex,
                weight,
                vaccination: vaccination || false,
                neutered: neutered || false,
                disability: disability || false,
                medicalConditions: medicalConditions || [],
                bio,
                userId,
            },
        });

        return NextResponse.json(pet);
    } catch (error) {
        console.error('[PETS_POST]', error);
        return new NextResponse('Internal error', { status: 500 });
    }
}

export async function GET() {
    try {
        const { userId } = await auth();

        if (!userId) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        // Get all pets for current user
        const pets = await db.pet.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });

        return NextResponse.json(pets);
    } catch (error) {
        console.error('[PETS_GET]', error);
        return new NextResponse('Internal error', { status: 500 });
    }
}