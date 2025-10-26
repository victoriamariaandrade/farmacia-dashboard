export async function buscarCEP(cepRaw) {
    const cep = (cepRaw || '').replace(/\D/g, '');
    if (cep.length !== 8) throw new Error('CEP inválido');

    const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    const json = await res.json();


    if (json.erro) throw new Error('CEP não encontrado');

    console.log(json)

    return {
        logradouro: json.logradouro || '',
        bairro: json.bairro || '',
        cidade: json.localidade || '',
        uf: json.uf || ''
    };
}
