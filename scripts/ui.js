import { fmtMoney, fmtDate, daysUntil } from './utils.js';

let chartCategorias, chartVencimento;

export function renderTable(tbody, data, filtro) {
    const q = (filtro || '').toLowerCase();
    const rows = data.filter(x => x.nome?.toLowerCase().includes(q) || x.categoria?.toLowerCase().includes(q));
    tbody.innerHTML = rows.map(item => {
        const local = [item.cidade, item.uf].filter(Boolean).join(' / ');
        const low = Number(item.quantidade || 0) <= 5;
        const validity = item.validade ? new Date(item.validade) : null;
        const near = validity ? daysUntil(validity) <= 30 : false;
        return `
                <tr class="${low ? 'table-warning' : ''} ${near ? 'table-danger' : ''}">
                    <td class="fw-semibold">${item.nome || ''}</td>
                    <td>${item.categoria || ''}</td>
                    <td class="text-end">${item.quantidade ?? 0}</td>
                    <td class="text-end">${fmtMoney(Number(item.preco || 0))}</td>
                    <td>${item.fornecedor || ''}</td>
                    <td>${fmtDate(item.validade)}</td>
                    <td>${local}</td>
                    <td class="text-end">
                    <button class="btn btn-sm btn-outline-primary me-1" title="Editar" data-id="${item.id}" data-action="edit"><i class="bi bi-pencil"></i></button>
                    <button class="btn btn-sm btn-outline-danger" title="Excluir" data-id="${item.id}" data-action="del"><i class="bi bi-trash"></i></button>
                    </td>
                </tr>
        `;
    }).join('');
}

export function updateKPIsAndCharts(data, elements) {
    const { totalItens, valorTotal, kpiValor, kpiCategorias, kpiBaixoEstoque, kpiBaixoEstoqueBar, kpiVencendo } = elements;
    const total = data.length;
    const valTotal = data.reduce((acc, x) => acc + (Number(x.preco || 0) * Number(x.quantidade || 0)), 0);
    totalItens.textContent = `${total} itens`;
    valorTotal.textContent = fmtMoney(valTotal);
    kpiValor.textContent = fmtMoney(valTotal);

    const categorias = new Map();
    for (const x of data) {
        const key = (x.categoria || 'Outros').trim();
        categorias.set(key, (categorias.get(key) || 0) + Number(x.quantidade || 0));
    }
    kpiCategorias.textContent = categorias.size;
    const baixo = data.filter(x => Number(x.quantidade || 0) <= 5).length;
    kpiBaixoEstoque.textContent = baixo;
    const perc = total ? Math.round((baixo / total) * 100) : 0;
    kpiBaixoEstoqueBar.style.width = perc + '%';
    const venc30 = data.filter(x => x.validade && daysUntil(x.validade) <= 30).length;
    kpiVencendo.textContent = venc30;

    // chartss
    const catLabels = Array.from(categorias.keys());
    const catValues = Array.from(categorias.values());
    const vencOk = total - venc30;
    const vencData = [venc30, Math.max(0, vencOk)];

    const el1 = document.getElementById('chartCategorias');
    if (chartCategorias) chartCategorias.destroy();
    chartCategorias = new Chart(el1, {
        type: 'bar',
        data: { labels: catLabels, datasets: [{ label: 'Quantidade', data: catValues, backgroundColor: '#4f46e5' }] },
        options: { responsive: true, maintainAspectRatio: true }
    });

    const el2 = document.getElementById('chartVencimento');
    if (chartVencimento) chartVencimento.destroy();
    chartVencimento = new Chart(el2, {
        type: 'doughnut',
        data: { labels: ['Vencendo em 30d', 'OK'], datasets: [{ data: vencData, backgroundColor: ['#dc2626', '#16a34a'] }] },
        options: { responsive: true, maintainAspectRatio: true }
    });
}
