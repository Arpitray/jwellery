import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

const BUCKET = 'product-images';

export async function GET() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!serviceRoleKey) {
    return NextResponse.json(
      { error: 'SUPABASE_SERVICE_ROLE_KEY not set in environment variables.' },
      { status: 500 }
    );
  }

  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    serviceRoleKey
  );

  // Check if bucket already exists
  const { data: buckets, error: listError } = await supabaseAdmin.storage.listBuckets();
  if (listError) {
    return NextResponse.json({ error: listError.message }, { status: 500 });
  }

  const exists = buckets.some((b) => b.name === BUCKET);
  if (exists) {
    // Ensure the bucket is public so uploaded files are accessible via URL
    await supabaseAdmin.storage.updateBucket(BUCKET, { public: true });
    return NextResponse.json({ message: `Bucket '${BUCKET}' already exists (set to public).` });
  }

  // Create the bucket (public so getPublicUrl works without signed URLs)
  const { error: createError } = await supabaseAdmin.storage.createBucket(BUCKET, {
    public: true,
    allowedMimeTypes: ['image/*'],
    fileSizeLimit: 10 * 1024 * 1024, // 10 MB max per image
  });

  if (createError) {
    return NextResponse.json({ error: createError.message }, { status: 500 });
  }

  return NextResponse.json({ message: `Bucket '${BUCKET}' created successfully.` });
}
