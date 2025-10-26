import { insertMedicamento, updateMedicamento, deleteMedicamento, fetchMedicamentos } from './services/medicamentosService.js';
import { buscarCEP } from './services/viacepService.js';
import { renderTable, updateKPIsAndCharts } from './ui.js';
import { fmtMoney } from './utils.js';

let DATA = [];

export async function loadAndRenderAll(elements) {
    try {
        DATA = await fetchMedicamentos();
    } catch (err) {
        console.error('Erro ao carregar medicamentos:', err);
        DATA = [];
        // notifica o usuario (se der erro no supa
        try { notify(elements.toast, 'Não foi possível carregar dados (Supabase)', true); } catch (e) { }
    }
    renderTable(elements.tbody, DATA, elements.filtro.value);
    updateKPIsAndCharts(DATA, elements);
    fillDatalistCategorias(elements.datalistCategorias, DATA);
}

export function setupDelegation(elements) {
    elements.tbody.addEventListener('click', async (e) => {
        const btn = e.target.closest('button[data-action]');
        if (!btn) return;
        const id = btn.getAttribute('data-id');
        const action = btn.getAttribute('data-action');
        const item = DATA.find(x => x.id === id);
        if (action === 'edit' && item) fillForm(elements, item);
        if (action === 'del') {
            if (!confirm('Remover este item?')) return;
            try {
                await deleteMedicamento(id);
                await loadAndRenderAll(elements);
                notify(elements.toast, 'Removido');
            } catch (err) {
                console.error(err);
                notify(elements.toast, 'Erro ao remover', true);
            }
        }
    });

    elements.filtro.addEventListener('input', () => renderTable(elements.tbody, DATA, elements.filtro.value));
}

export function fillDatalistCategorias(datalist, data) {
    const set = new Set(data.map(x => (x.categoria || '').trim()).filter(Boolean));
    datalist.innerHTML = Array.from(set).map(v => `<option value="${v}"></option>`).join('');
}

export function fillForm(elements, item) {
    elements.inputId.value = item.id;
    elements.inputNome.value = item.nome || '';
    elements.inputCategoria.value = item.categoria || '';
    elements.inputQuantidade.value = item.quantidade ?? 0;
    elements.inputPreco.value = item.preco ?? 0;
    elements.inputFornecedor.value = item.fornecedor || '';
    elements.inputValidade.value = item.validade ? new Date(item.validade).toISOString().slice(0, 10) : '';
    elements.inputCEP.value = item.cep || '';
    elements.inputLogradouro.value = item.logradouro || '';
    elements.inputBairro.value = item.bairro || '';
    elements.inputCidade.value = item.cidade || '';
    elements.inputUF.value = item.uf || '';
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
}

export function setupForm(elements) {
    elements.form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            nome: elements.inputNome.value.trim(),
            categoria: elements.inputCategoria.value.trim(),
            quantidade: Number(elements.inputQuantidade.value || 0),
            preco: Number(elements.inputPreco.value || 0),
            fornecedor: elements.inputFornecedor.value.trim() || null,
            validade: elements.inputValidade.value ? new Date(elements.inputValidade.value).toISOString() : null,
            cep: elements.inputCEP.value || null,
            logradouro: elements.inputLogradouro.value || null,
            bairro: elements.inputBairro.value || null,
            cidade: elements.inputCidade.value || null,
            uf: elements.inputUF.value || null,
        };

        try {
            if (elements.inputId.value) {
                await updateMedicamento(elements.inputId.value, payload);
                notify(elements.toast, 'Medicamento atualizado!');
            } else {
                await insertMedicamento(payload);
                notify(elements.toast, 'Medicamento adicionado!');
            }
            elements.form.reset();
            elements.inputId.value = '';
            await loadAndRenderAll(elements);
        } catch (err) {
            console.error(err);
            notify(elements.toast, 'Erro ao salvar', true);
        }
    });

    elements.btnCEP.addEventListener('click', async () => {
        try {
            const addr = await buscarCEP(elements.inputCEP.value);
            elements.inputLogradouro.value = addr.logradouro;
            elements.inputBairro.value = addr.bairro;
            elements.inputCidade.value = addr.cidade;
            elements.inputUF.value = addr.uf;
            notify(elements.toast, 'Endereço preenchido com ViaCEP');
        } catch (err) {
            console.error(err);
            notify(elements.toast, 'Erro ao buscar CEP', true);
        }
    });

    async function doCepLookup() {
        try {
            const raw = elements.inputCEP.value || '';
            console.debug('doCepLookup: raw cep=', raw);
            let cepVal = raw.trim();
            if (!cepVal) return; // vazio
            const digits = cepVal.replace(/\D/g, '');
            if (digits.length === 8) {
                const formatted = digits.replace(/(\d{5})(\d{3})/, '$1-$2');
                elements.inputCEP.value = formatted;
                cepVal = formatted;
            }
            console.debug('doCepLookup: buscando cep=', cepVal);
            const addr = await buscarCEP(cepVal);
            console.debug('doCepLookup: addr=', addr);
            elements.inputLogradouro.value = addr.logradouro;
            elements.inputBairro.value = addr.bairro;
            elements.inputCidade.value = addr.cidade;
            elements.inputUF.value = addr.uf;
            notify(elements.toast, 'Endereço preenchido com ViaCEP');
        } catch (err) {
            console.debug('doCepLookup erro:', err?.message || err);
            // só notifica quando for erro real nda API do CPF
            notify(elements.toast, 'CEP inválido / não encontrado', true);
        }
    }

    if (elements.inputCEP) {
        elements.inputCEP.addEventListener('blur', (e) => { console.debug('inputCEP event: blur'); doCepLookup(); });
        elements.inputCEP.addEventListener('change', (e) => { console.debug('inputCEP event: change'); doCepLookup(); });
        elements.inputCEP.addEventListener('focusout', (e) => { console.debug('inputCEP event: focusout'); /* fallback */ });
    }

    elements.btnReset.addEventListener('click', () => {
        elements.form.reset();
        elements.inputId.value = '';
    });
}

export function notify(toastEl, msg, isError = false) {
    const toastMsg = toastEl.querySelector('#toastMsg');
    toastEl.classList.toggle('text-bg-danger', isError);
    toastEl.classList.toggle('text-bg-dark', !isError);
    toastMsg.textContent = msg;
    const bs = new bootstrap.Toast(toastEl);
    bs.show();
}
