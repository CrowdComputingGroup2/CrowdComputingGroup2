import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';
import { FunctionsHttpError } from '@supabase/supabase-js';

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
    const { data, error } = await supabase.functions.invoke(
        'participants',
        {
            body: {
                action: 'create',
                prolific_id
            }
        }
    );

    if (error) {
        console.error('Create error:', error);
        throw error;
    }

    localStorage.setItem('participant_token', data.token);
    return data.token;
}

export async function updateStatus(status) {
    const token = localStorage.getItem('participant_token');
    const { data, error } = await supabase.functions.invoke(
        'participants',
        {
            body: {
                action: 'update',
                token,
                status
            }
        }
    );

    if (error) {
        console.error('Update error:', error);
        throw error;
    }
    return data;
}