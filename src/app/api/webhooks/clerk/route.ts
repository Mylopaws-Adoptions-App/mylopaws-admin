import { Webhook } from 'svix';
import { headers } from 'next/headers';
import type {WebhookEvent} from '@clerk/nextjs/server';
import { db } from '@/server/db';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    // Get the headers
    const headersList = await headers();
    const svix_id = headersList.get('svix-id');
    const svix_timestamp = headersList.get('svix-timestamp');
    const svix_signature = headersList.get('svix-signature');

    // If there are no headers, error out
    if (!svix_id || !svix_timestamp || !svix_signature) {
        return new NextResponse('Missing svix headers', { status: 400 });
    }

    // Get the body
    const payload = await req.json();
    const body = JSON.stringify(payload);

    // Create a new Svix instance with the webhook secret
    const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;

    if (!webhookSecret) {
        return new NextResponse('Missing webhook secret', { status: 500 });
    }

    // Create a new Svix instance with the webhook secret
    const wh = new Webhook(webhookSecret);

    let evt: WebhookEvent;

    // Verify the webhook payload
    try {
        evt = wh.verify(body, {
            'svix-id': svix_id,
            'svix-timestamp': svix_timestamp,
            'svix-signature': svix_signature,
        }) as WebhookEvent;
    } catch (err) {
        console.error('Error verifying webhook:', err);
        return new NextResponse('Error verifying webhook', { status: 400 });
    }

    // Handle the webhook
    const eventType = evt.type;

    if (eventType === 'user.created') {
        const { id, email_addresses, image_url, first_name, last_name } = evt.data;

        const email = email_addresses[0]?.email_address;

        if (!email) {
            return new NextResponse('No email found', { status: 400 });
        }

        // Construct name from first_name and last_name if available
        const name = first_name && last_name
            ? `${first_name} ${last_name}`
            : first_name || undefined;

        // Create a new user
        await db.user.create({
            data: {
                id,
                email,
                imageUrl: image_url,
                name,
            },
        });

        return NextResponse.json({ success: true, message: 'User created' });
    }

    if (eventType === 'user.updated') {
        const { id, email_addresses, image_url, first_name, last_name } = evt.data;

        const email = email_addresses[0]?.email_address;

        if (!email) {
            return new NextResponse('No email found', { status: 400 });
        }

        // Construct name from first_name and last_name if available
        const name = first_name && last_name
            ? `${first_name} ${last_name}`
            : first_name || undefined;

        // Update existing user
        await db.user.update({
            where: { id },
            data: {
                email,
                imageUrl: image_url,
                name,
            },
        });

        return NextResponse.json({ success: true, message: 'User updated' });
    }

    if (eventType === 'user.deleted') {
        const { id } = evt.data;

        // Delete user
        await db.user.delete({
            where: { id },
        });

        return NextResponse.json({ success: true, message: 'User deleted' });
    }

    // Return a success response for any other events
    return NextResponse.json({ success: true, message: 'Webhook received' });
}