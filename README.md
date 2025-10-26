# Farmácia Dashboard

Este repositório contém o dashboard de estoque de farmácia.

Arquitetura:
- `index.html` - página principal
- `styles/style.css` - estilos extraídos
- `scripts/config.js` - configuracões
- `scripts/supabase.js` - Client do Supabase
- `scripts/services/medicamentosService.js` - funções de CRUD para o Supabase (usando a tabela `remedios`)
- `scripts/services/viacepService.js` - integração com a ViaCEP
- `scripts/utils.js` - utilitários de formatação
- `scripts/ui.js` - renderização de tabela e gráficos ( com Chart.js)
- `scripts/formHandler.js` - lógica de formulário, eventos e orquestração
- `scripts/main.js` - entrypoint que inicializa a app
