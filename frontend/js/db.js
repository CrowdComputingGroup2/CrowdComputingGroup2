import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

const supabase = createClient(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_KEY
);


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

export async function addSample(item_id) {
    const response = await fetch("../../pool.csv");
    if (!response.ok) { throw new Error("Could not load pool.csv"); }
    const csvText = await response.text();
    const rows = csvText.trim().split("\n");
    const headers = rows[0].split(",");
    const data = rows.slice(1).map(row => {
        const values = row.split(",");
        return Object.fromEntries(
            headers.map((header, i) => [header.trim(), values[i]?.trim()])
        );
    });

    const row = data.find(r => r.item_id === item_id);
    if (!row) { 
        console.error(`Could not find sample with id ${item_id}`);
    } 
    
    const { _, error } = await supabase.functions.invoke(
        'participants', 
        {
            body: {
                action: 'create',
                item_id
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