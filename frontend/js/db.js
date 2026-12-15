import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

const supabase = createClient(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_KEY
);

async function testDatabase() {
    const { data, error } = await supabase
        .from('test')
        .insert([
            { message: 'test' }
        ])
        .select();

    if (error) {
        console.error('err:', error);
        return;
    }
    console.log('saved:', data);
}

// testDatabase();