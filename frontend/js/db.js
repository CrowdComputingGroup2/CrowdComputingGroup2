import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';
import Papa from 'papaparse';

const ERROR_TYPE_MAP = {
    hallucination: "hallucination",
    omission: "omission",
    attribute: "incorrect_attribute",
    transcription: "transcription_error",
    other: "other",
};

const supabase = createClient(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_KEY
);

export async function getSample(item_id, token) {
    const { data, error } = await supabase.functions.invoke(
        'samples',
        {
            body: {
                action: 'get',
                item_id,
                token
            }
        }
    );

    if (error) {
        console.error("Get sample error:", error);
        throw error;
    }

    return data.data;
}

export async function createParticipant(prolific_id) {
    const { data, error } = await supabase.functions.invoke(
        'participants', {
            body: {
                action: 'create',
                prolific_id
            }});

    if (error) {
        console.error('Create error:', error);
        throw error;
    }

    localStorage.setItem('fbw_participant_token', data.token);
    return data.token;
}

/**
 * This uses the dataset file. Only accessible with this saved locally.
 * Function only used to add samples to the database, so not needed anymore
 */
export async function addSample(item_id) {
    const response = await fetch(`${import.meta.env.BASE_URL}pool.csv`);
    if (!response.ok) { throw new Error("Could not load pool.csv");}

    const csvText = await response.text();
        
    const { data, errors } = Papa.parse(csvText, {
        header: true,
        skipEmptyLines: true,
        delimiter: ","
    });
    if (errors.length > 0) {
        throw new Error("Could not parse pool.csv");
    }

    const sample = data.find(row => row.item_id === item_id);
    if (!sample) {
        throw new Error(`Could not find sample with id ${item_id}`);
    }

    const { data: result, error } = await supabase.functions.invoke(
        'samples',
        {
            body: {
                action: 'create',
                sample
            }
        }
    );

    if (error) {
        console.error("Sample creation error:", error);
        throw error;
    }

    return result;
}

export async function setFirstErrorTime(token, sampleId) {
    const { data, error } = await supabase.functions.invoke(
        'participant-samples',
        {
            body: {
                action: 'first_error',
                token,
                sample_id: sampleId
            }
        }
    );

    if (error) {
        console.error('Update first-error-time error:', error);
        throw error;
    }
    return data;
}

export async function getTrueCounts(sampleIds) {
    const { data, error } = await supabase.functions.invoke("samples", {
        body: {
            action: "counts",
            sample_ids: sampleIds
        }
    });

    if (error) throw error;
    return data;
}

export async function updateStatus(token, status) {
    console.log("Token exists:", !!token);
    console.log("Token length:", token?.length);
    console.log("Token format:", /^[a-f0-9]{64}$/.test(token || ""));
    console.log("Status:", status);

    const { data, error } = await supabase.functions.invoke(
        'participants', {
            body: {
                action: 'update',
                token,
                status
            }});

    if (error) {
        console.error('Update error:', error);
        if (error.context) {
            console.error(
                "Server response:",
                await error.context.clone().text()
            );
        }
        throw error;
    }

    return data;
}

export async function addParticipantSample(token, sample_id) {
    const { data, error } = await supabase.functions.invoke(
        'participant-samples',
        {
            body: {
                action: 'create',
                token,
                sample_id
            }
        }
    );

    if (error) {
        console.error("Create error:", error);

        const response = await error.context;
        console.error("Server response:", await response.text());
        throw error;
    }

    return data;
}

export async function addParticipantErrors(token, sample_id, marks) {
    const errors = marks.map(mark => ({
        error_type: ERROR_TYPE_MAP[mark.type],
        selection_type: mark.selection_type,
        content: mark.text || null,
        rationale: mark.why,
        image_region: mark.image_region || null
    }));

    const { data, error } = await supabase.functions.invoke(
        'participant-errors',
        {
            body: {
                action: 'create',
                token,
                sample_id,
                errors
            }
        }
    );

    if (error) {
        console.error('Add participant errors error:', error);
        throw error;
    }

    return data;
}

export async function completeParticipantSample(token, sample_id) {
    const { data, error } = await supabase.functions.invoke(
        'participant-samples',
        {
            body: {
                action: 'complete',
                token,
                sample_id
            }
        }
    );

    if (error) {
        console.error('Complete error:', error);
        throw error;
    }
    return data;
}
