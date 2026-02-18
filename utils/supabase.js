import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://ljxgwiuvdpuarvdszjts.supabase.co';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY || 'sb_publishable_w7unyWZ0i1_TmGuGyti5CA_Ah6wPE8G';

export const supabase = createClient(supabaseUrl, supabaseKey);

export async function createProduct(product) {
	// product is an object matching your `products` table columns
	const { data, error } = await supabase
		.from('products')
		.insert([product])
		.select();
	if (error) throw error;
	return data;
}

export async function getProducts() {
	const { data, error } = await supabase.from('products').select('*');
	if (error) throw error;
	return data;
}