export async function loadMedicamentos(supabase) {
  const { data, error } = await supabase.from('remedios').select('*').order('created_at', { ascending: false });

  if (error) {
    console.error(error);
    alert('Erro ao carregar dados');
    return;
  }
  console.log(data);
}
