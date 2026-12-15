import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

const supabase = createClient(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_KEY
);

async function testDatabase() {
    const { data, error } = await supabase
        .from('test')
        .insert([
            { message: 'hi this is a test // alice' }
        ]);

    if (error) {
        console.error('err:', error);
        return;
    }
}

// testDatabase();

export async function createParticipant(prolific_id) {
    const { data, error } = await supabase
        .from('participants')
        .insert([
            { 
                prolific_id: prolific_id,
            }
        ]);

    if (error) {
        console.error('err:', error);
        return;
    }
}