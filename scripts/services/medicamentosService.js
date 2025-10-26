import { getSupabase } from '../supabase.js';

export async function fetchMedicamentos() {
    const supabase = getSupabase();
    const { data, error } = await supabase
        .from('remedios')
        .select('*')
        .order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
}

export async function insertMedicamento(payload) {
    const supabase = getSupabase();
    const { error } = await supabase.from('remedios').insert(payload);
    if (error) throw error;
}

export async function updateMedicamento(id, payload) {
    const supabase = getSupabase();
    const { error } = await supabase.from('remedios').update(payload).eq('id', id);
    if (error) throw error;
}

export async function deleteMedicamento(id) {
    const supabase = getSupabase();
    const { error } = await supabase.from('remedios').delete().eq('id', id);
    if (error) throw error;
}
