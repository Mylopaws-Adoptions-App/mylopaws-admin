import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { db } from '@/server/db';

export async function GET(
    req: Request,
    { params }: { params: { petId: string } }
) {
    try {
        const { userId } = await auth();

        if (!userId) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const { petId } = params;

        if (!petId) {
            return new NextResponse('Pet ID is required', { status: 400 });
        }

        // Find pet by ID, ensuring it belongs to the current user
        const pet = await db.pet.findUnique({
            where: {
                id: petId,
                userId,
            },
        });

        if (!pet) {
            return new NextResponse('Pet not found', { status: 404 });
        }

        return NextResponse.json(pet);
    } catch (error) {
        console.error('[PET_GET]', error);
        return new NextResponse('Internal error', { status: 500 });
    }
}

export async function PATCH(
    req: Request,
    { params }: { params: { petId: string } }
) {
    try {
        const { userId } = await auth();

        if (!userId) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const { petId } = params;

        if (!petId) {
            return new NextResponse('Pet ID is required', { status: 400 });
        }

        const body = await req.json();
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

        // Check if pet exists and belongs to current user
        const existingPet = await db.pet.findUnique({
            where: {
                id: petId,
                userId,
            },
        });

        if (!existingPet) {
            return new NextResponse('Pet not found', { status: 404 });
        }

        // Update pet
        const updatedPet = await db.pet.update({
            where: { id: petId },
            data: {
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
                bio,
            },
        });

        return NextResponse.json(updatedPet);
    } catch (error) {
        console.error('[PET_PATCH]', error);
        return new NextResponse('Internal error', { status: 500 });
    }
}

export async function DELETE(
    req: Request,
    { params }: { params: { petId: string } }
) {
    try {
        const { userId } = await auth();

        if (!userId) {
            return new NextResponse('Unauthorized', { status: 401 });
        }

        const { petId } = params;

        if (!petId) {
            return new NextResponse('Pet ID is required', { status: 400 });
        }

        // Check if pet exists and belongs to current user
        const existingPet = await db.pet.findUnique({
            where: {
                id: petId,
                userId,
            },
        });

        if (!existingPet) {
            return new NextResponse('Pet not found', { status: 404 });
        }

        // Delete pet
        await db.pet.delete({
            where: { id: petId },
        });

        return new NextResponse(null, { status: 204 });
    } catch (error) {
        console.error('[PET_DELETE]', error);
        return new NextResponse('Internal error', { status: 500 });
    }
}