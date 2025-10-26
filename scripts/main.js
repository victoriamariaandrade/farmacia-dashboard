import { initSupabase } from './supabase.js';
import { loadAndRenderAll, setupDelegation, setupForm } from './formHandler.js';

export async function startApp() {
  initSupabase();

  const elements = {
    tbody: document.getElementById('tbodyMedicamentos'),
    filtro: document.getElementById('filtro'),
    form: document.getElementById('formMed'),
    inputId: document.getElementById('id'),
    inputNome: document.getElementById('nome'),
    inputCategoria: document.getElementById('categoria'),
    inputQuantidade: document.getElementById('quantidade'),
    inputPreco: document.getElementById('preco'),
    inputFornecedor: document.getElementById('fornecedor'),
    inputValidade: document.getElementById('validade'),
    inputCEP: document.getElementById('cep'),
    inputLogradouro: document.getElementById('logradouro'),
    inputBairro: document.getElementById('bairro'),
    inputCidade: document.getElementById('cidade'),
    inputUF: document.getElementById('uf'),
    btnCEP: document.getElementById('btnCEP'),
    btnReset: document.getElementById('btnReset'),
    totalItens: document.getElementById('totalItens'),
    valorTotal: document.getElementById('valorTotal'),
    kpiValor: document.getElementById('kpiValor'),
    kpiCategorias: document.getElementById('kpiCategorias'),
    kpiBaixoEstoque: document.getElementById('kpiBaixoEstoque'),
    kpiBaixoEstoqueBar: document.getElementById('kpiBaixoEstoqueBar'),
    kpiVencendo: document.getElementById('kpiVencendo'),
    datalistCategorias: document.getElementById('datalistCategorias'),
    toast: document.getElementById('toast')
  };

  const missing = Object.entries(elements).filter(([k, v]) => !v).map(([k]) => k);
  if (missing.length) {
    console.warn('Elementos DOM ausentes:', missing);
  }

  console.debug('startApp: elementos carregados (true=presente):', Object.fromEntries(Object.entries(elements).map(([k, v]) => [k, !!v])));

  await loadAndRenderAll(elements).catch(err => console.debug(err));
  setupDelegation(elements);
  setupForm(elements);
}

document.addEventListener('DOMContentLoaded', () => startApp());
