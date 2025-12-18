 // Banco de dados de tarefas simulado com localStorage
        const bancoDeDados = {
            // Inicializa o armazenamento
            inicializar() {
                if (!localStorage.getItem('tarefas')) {
                    localStorage.setItem('tarefas', JSON.stringify([]));
                }
            },
            
            // Obtém todas as tarefas
            obterTarefas() {
                return JSON.parse(localStorage.getItem('tarefas')) || [];
            },
            
            // Salva uma nova tarefa
            salvarTarefa(tarefa) {
                const tarefas = this.obterTarefas();
                tarefa.id = Date.now(); // ID único baseado no timestamp
                tarefa.dataCriacao = new Date().toISOString();
                tarefa.concluida = false;
                tarefas.push(tarefa);
                localStorage.setItem('tarefas', JSON.stringify(tarefas));
                return tarefa;
            },
            
            // Atualiza uma tarefa existente
            atualizarTarefa(id, dadosAtualizados) {
                const tarefas = this.obterTarefas();
                const indice = tarefas.findIndex(t => t.id === id);
                if (indice !== -1) {
                    tarefas[indice] = { ...tarefas[indice], ...dadosAtualizados };
                    localStorage.setItem('tarefas', JSON.stringify(tarefas));
                    return true;
                }
                return false;
            },
            
            // Remove uma tarefa
            removerTarefa(id) {
                const tarefas = this.obterTarefas();
                const novasTarefas = tarefas.filter(t => t.id !== id);
                localStorage.setItem('tarefas', JSON.stringify(novasTarefas));
                return true;
            },
            
            // Alternar status de conclusão
            alternarConclusao(id) {
                const tarefas = this.obterTarefas();
                const indice = tarefas.findIndex(t => t.id === id);
                if (indice !== -1) {
                    tarefas[indice].concluida = !tarefas[indice].concluida;
                    localStorage.setItem('tarefas', JSON.stringify(tarefas));
                    return tarefas[indice].concluida;
                }
                return false;
            },
            
            // Limpar tarefas concluídas
            limparConcluidas() {
                const tarefas = this.obterTarefas();
                const tarefasAtivas = tarefas.filter(t => !t.concluida);
                localStorage.setItem('tarefas', JSON.stringify(tarefasAtivas));
                return tarefasAtivas;
            }
        };

        // Aplicação principal
        const aplicacao = {
            filtroAtual: 'todas',
            termoBusca: '',
            
            inicializar() {
                bancoDeDados.inicializar();
                this.carregarElementosDOM();
                this.configurarEventos();
                this.atualizarListaTarefas();
                this.atualizarEstatisticas();
            },
            
            carregarElementosDOM() {
                // Formulário principal
                this.formularioTarefa = document.getElementById('formulario-tarefa');
                this.tituloInput = document.getElementById('titulo');
                this.descricaoInput = document.getElementById('descricao');
                this.categoriaInput = document.getElementById('categoria');
                this.prioridadeInput = document.getElementById('prioridade');
                this.dataVencimentoInput = document.getElementById('data-vencimento');
                
                // Botões de prioridade
                this.botoesPrioridade = document.querySelectorAll('.prioridade-btn');
                this.botoesPrioridadeEditar = document.querySelectorAll('.prioridade-btn-editar');
                
                // Lista de tarefas
                this.listaTarefas = document.getElementById('lista-tarefas');
                this.nenhumaTarefa = document.getElementById('nenhuma-tarefa');
                
                // Filtros
                this.botoesFiltro = document.querySelectorAll('.filtro-btn');
                this.campoBusca = document.getElementById('campo-busca');
                
                // Botões de ação
                this.botaoLimparConcluidas = document.getElementById('limpar-concluidas');
                this.botaoExportar = document.getElementById('exportar-tarefas');
                
                // Modal de edição
                this.modalEditar = document.getElementById('modal-editar');
                this.formularioEditar = document.getElementById('formulario-editar');
                this.fecharModalBtn = document.getElementById('fechar-modal');
                this.cancelarEditarBtn = document.getElementById('cancelar-editar');
                this.tituloEditarInput = document.getElementById('titulo-editar');
                this.descricaoEditarInput = document.getElementById('descricao-editar');
                this.categoriaEditarInput = document.getElementById('categoria-editar');
                this.prioridadeEditarInput = document.getElementById('prioridade-editar');
                this.dataVencimentoEditarInput = document.getElementById('data-vencimento-editar');
                this.idEditarInput = document.getElementById('id-editar');
                
                // Estatísticas
                this.totalTarefas = document.getElementById('total-tarefas');
                this.tarefasConcluidas = document.getElementById('tarefas-concluidas');
                this.tarefasPendentes = document.getElementById('tarefas-pendentes');
                this.tarefasPrioridadeAlta = document.getElementById('tarefas-prioridade-alta');
            },
            
            configurarEventos() {
                // Formulário de nova tarefa
                this.formularioTarefa.addEventListener('submit', (e) => this.adicionarTarefa(e));
                
                // Botões de prioridade
                this.botoesPrioridade.forEach(botao => {
                    botao.addEventListener('click', () => this.selecionarPrioridade(botao, 'principal'));
                });
                
                this.botoesPrioridadeEditar.forEach(botao => {
                    botao.addEventListener('click', () => this.selecionarPrioridade(botao, 'editar'));
                });
                
                // Filtros
                this.botoesFiltro.forEach(botao => {
                    botao.addEventListener('click', () => this.aplicarFiltro(botao));
                });
                
                // Busca
                this.campoBusca.addEventListener('input', (e) => {
                    this.termoBusca = e.target.value.toLowerCase();
                    this.atualizarListaTarefas();
                });
                
                // Botões de ação
                this.botaoLimparConcluidas.addEventListener('click', () => this.limparTarefasConcluidas());
                this.botaoExportar.addEventListener('click', () => this.exportarTarefas());
                
                // Modal
                this.fecharModalBtn.addEventListener('click', () => this.fecharModal());
                this.cancelarEditarBtn.addEventListener('click', () => this.fecharModal());
                this.formularioEditar.addEventListener('submit', (e) => this.salvarEdicao(e));
                
                // Fecha modal ao clicar fora
                this.modalEditar.addEventListener('click', (e) => {
                    if (e.target === this.modalEditar) {
                        this.fecharModal();
                    }
                });
                
                // Configurar data mínima para hoje
                const hoje = new Date().toISOString().split('T')[0];
                this.dataVencimentoInput.min = hoje;
                this.dataVencimentoEditarInput.min = hoje;
            },
            
            selecionarPrioridade(botao, tipo) {
                const prioridade = botao.getAttribute('data-prioridade');
                
                if (tipo === 'principal') {
                    this.botoesPrioridade.forEach(b => {
                        b.classList.remove('active');
                        b.classList.remove('bg-red-100', 'bg-yellow-100', 'bg-green-100');
                    });
                    
                    botao.classList.add('active');
                    if (prioridade === 'alta') botao.classList.add('bg-red-100');
                    if (prioridade === 'media') botao.classList.add('bg-yellow-100');
                    if (prioridade === 'baixa') botao.classList.add('bg-green-100');
                    
                    this.prioridadeInput.value = prioridade;
                } else {
                    this.botoesPrioridadeEditar.forEach(b => {
                        b.classList.remove('active');
                        b.classList.remove('bg-red-100', 'bg-yellow-100', 'bg-green-100');
                    });
                    
                    botao.classList.add('active');
                    if (prioridade === 'alta') botao.classList.add('bg-red-100');
                    if (prioridade === 'media') botao.classList.add('bg-yellow-100');
                    if (prioridade === 'baixa') botao.classList.add('bg-green-100');
                    
                    this.prioridadeEditarInput.value = prioridade;
                }
            },
            
            adicionarTarefa(e) {
                e.preventDefault();
                
                const tarefa = {
                    titulo: this.tituloInput.value.trim(),
                    descricao: this.descricaoInput.value.trim(),
                    categoria: this.categoriaInput.value.trim() || 'Geral',
                    prioridade: this.prioridadeInput.value,
                    dataVencimento: this.dataVencimentoInput.value,
                    concluida: false
                };
                
                if (!tarefa.titulo) {
                    alert('Por favor, insira um título para a tarefa');
                    return;
                }
                
                bancoDeDados.salvarTarefa(tarefa);
                this.atualizarListaTarefas();
                this.atualizarEstatisticas();
                this.limparFormulario();
                
                // Feedback visual
                const botaoSubmit = this.formularioTarefa.querySelector('button[type="submit"]');
                const textoOriginal = botaoSubmit.innerHTML;
                botaoSubmit.innerHTML = '<i class="fas fa-check mr-2"></i>Tarefa Adicionada!';
                botaoSubmit.classList.remove('bg-blue-500');
                botaoSubmit.classList.add('bg-green-500');
                
                setTimeout(() => {
                    botaoSubmit.innerHTML = textoOriginal;
                    botaoSubmit.classList.remove('bg-green-500');
                    botaoSubmit.classList.add('bg-blue-500');
                }, 2000);
            },
            
            limparFormulario() {
                this.formularioTarefa.reset();
                this.prioridadeInput.value = 'media';
                
                // Resetar botões de prioridade
                this.botoesPrioridade.forEach(botao => {
                    botao.classList.remove('active', 'bg-red-100', 'bg-yellow-100', 'bg-green-100');
                    if (botao.getAttribute('data-prioridade') === 'media') {
                        botao.classList.add('active', 'bg-yellow-100');
                    }
                });
            },
            
            atualizarListaTarefas() {
                let tarefas = bancoDeDados.obterTarefas();
                
                // Aplicar filtro
                if (this.filtroAtual === 'pendentes') {
                    tarefas = tarefas.filter(t => !t.concluida);
                } else if (this.filtroAtual === 'concluidas') {
                    tarefas = tarefas.filter(t => t.concluida);
                } else if (this.filtroAtual === 'alta') {
                    tarefas = tarefas.filter(t => t.prioridade === 'alta');
                }
                
                // Aplicar busca
                if (this.termoBusca) {
                    tarefas = tarefas.filter(t => 
                        t.titulo.toLowerCase().includes(this.termoBusca) ||
                        t.descricao.toLowerCase().includes(this.termoBusca) ||
                        t.categoria.toLowerCase().includes(this.termoBusca)
                    );
                }
                
                // Ordenar: não concluídas primeiro, depois por prioridade, depois por data
                tarefas.sort((a, b) => {
                    // Primeiro, por status de conclusão
                    if (a.concluida && !b.concluida) return 1;
                    if (!a.concluida && b.concluida) return -1;
                    
                    // Depois, por prioridade (alta > média > baixa)
                    const ordemPrioridade = { alta: 1, media: 2, baixa: 3 };
                    if (ordemPrioridade[a.prioridade] !== ordemPrioridade[b.prioridade]) {
                        return ordemPrioridade[a.prioridade] - ordemPrioridade[b.prioridade];
                    }
                    
                    // Depois, por data de vencimento (mais próxima primeiro)
                    if (a.dataVencimento && b.dataVencimento) {
                        return new Date(a.dataVencimento) - new Date(b.dataVencimento);
                    }
                    
                    return 0;
                });
                
                // Limpar lista
                this.listaTarefas.innerHTML = '';
                
                // Mostrar mensagem se não houver tarefas
                if (tarefas.length === 0) {
                    this.listaTarefas.appendChild(this.nenhumaTarefa);
                    this.nenhumaTarefa.classList.remove('hidden');
                    return;
                }
                
                this.nenhumaTarefa.classList.add('hidden');
                
                // Adicionar tarefas à lista
                tarefas.forEach(tarefa => {
                    const elemento = this.criarElementoTarefa(tarefa);
                    this.listaTarefas.appendChild(elemento);
                });
            },
            
            criarElementoTarefa(tarefa) {
                const div = document.createElement('div');
                div.className = `item-tarefa bg-white rounded-lg border border-gray-200 p-4 entrada-suave ${tarefa.concluida ? 'tarefa-concluida' : ''}`;
                div.classList.add(`prioridade-${tarefa.prioridade}`);
                
                // Formatar data
                let dataFormatada = '';
                if (tarefa.dataVencimento) {
                    const data = new Date(tarefa.dataVencimento);
                    dataFormatada = data.toLocaleDateString('pt-BR');
                    
                    // Verificar se está atrasada
                    const hoje = new Date();
                    hoje.setHours(0, 0, 0, 0);
                    const dataVenc = new Date(tarefa.dataVencimento);
                    
                    if (dataVenc < hoje && !tarefa.concluida) {
                        div.classList.add('border-red-300');
                    }
                }
                
                // Ícone de prioridade
                let iconePrioridade = '';
                let corPrioridade = '';
                if (tarefa.prioridade === 'alta') {
                    iconePrioridade = 'fa-exclamation-circle';
                    corPrioridade = 'text-red-500';
                } else if (tarefa.prioridade === 'media') {
                    iconePrioridade = 'fa-exclamation';
                    corPrioridade = 'text-yellow-500';
                } else {
                    iconePrioridade = 'fa-arrow-down';
                    corPrioridade = 'text-green-500';
                }
                
                div.innerHTML = `
                    <div class="flex items-start">
                        <div class="mr-3 mt-1">
                            <button class="botao-concluir p-2 rounded-full ${tarefa.concluida ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}" data-id="${tarefa.id}">
                                <i class="fas fa-check ${tarefa.concluida ? '' : 'opacity-50'}"></i>
                            </button>
                        </div>
                        <div class="flex-1">
                            <div class="flex justify-between items-start">
                                <div>
                                    <h3 class="font-semibold text-lg ${tarefa.concluida ? 'text-gray-500' : 'text-gray-800'}">${tarefa.titulo}</h3>
                                    ${tarefa.descricao ? `<p class="text-gray-600 mt-1">${tarefa.descricao}</p>` : ''}
                                </div>
                                <div class="flex gap-2">
                                    ${dataFormatada ? `
                                        <span class="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm flex items-center">
                                            <i class="far fa-calendar mr-2"></i>${dataFormatada}
                                        </span>
                                    ` : ''}
                                    <span class="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm">
                                        ${tarefa.categoria}
                                    </span>
                                </div>
                            </div>
                            <div class="flex justify-between items-center mt-4">
                                <div class="flex items-center">
                                    <i class="fas ${iconePrioridade} ${corPrioridade} mr-2"></i>
                                    <span class="text-sm ${tarefa.prioridade === 'alta' ? 'text-red-600' : tarefa.prioridade === 'media' ? 'text-yellow-600' : 'text-green-600'}">
                                        ${tarefa.prioridade === 'alta' ? 'Alta Prioridade' : tarefa.prioridade === 'media' ? 'Média Prioridade' : 'Baixa Prioridade'}
                                    </span>
                                </div>
                                <div class="flex gap-2">
                                    <button class="botao-editar px-3 py-1 text-blue-600 hover:bg-blue-50 rounded-lg" data-id="${tarefa.id}">
                                        <i class="fas fa-edit mr-1"></i>Editar
                                    </button>
                                    <button class="botao-excluir px-3 py-1 text-red-600 hover:bg-red-50 rounded-lg" data-id="${tarefa.id}">
                                        <i class="fas fa-trash mr-1"></i>Excluir
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
                
                const botaoConcluir = div.querySelector('.botao-concluir');
                const botaoEditar = div.querySelector('.botao-editar');
                const botaoExcluir = div.querySelector('.botao-excluir');
                
                botaoConcluir.addEventListener('click', () => this.alternarConclusao(tarefa.id));
                botaoEditar.addEventListener('click', () => this.abrirModalEditar(tarefa));
                botaoExcluir.addEventListener('click', () => this.excluirTarefa(tarefa.id));
                
                return div;
            },
            
            alternarConclusao(id) {
                bancoDeDados.alternarConclusao(id);
                this.atualizarListaTarefas();
                this.atualizarEstatisticas();
            },
            
            abrirModalEditar(tarefa) {
                this.idEditarInput.value = tarefa.id;
                this.tituloEditarInput.value = tarefa.titulo;
                this.descricaoEditarInput.value = tarefa.descricao || '';
                this.categoriaEditarInput.value = tarefa.categoria;
                this.prioridadeEditarInput.value = tarefa.prioridade;
                this.dataVencimentoEditarInput.value = tarefa.dataVencimento || '';
                
                this.botoesPrioridadeEditar.forEach(botao => {
                    botao.classList.remove('active', 'bg-red-100', 'bg-yellow-100', 'bg-green-100');
                    if (botao.getAttribute('data-prioridade') === tarefa.prioridade) {
                        botao.classList.add('active');
                        if (tarefa.prioridade === 'alta') botao.classList.add('bg-red-100');
                        if (tarefa.prioridade === 'media') botao.classList.add('bg-yellow-100');
                        if (tarefa.prioridade === 'baixa') botao.classList.add('bg-green-100');
                    }
                });
                
                this.modalEditar.classList.remove('hidden');
            },
            
            fecharModal() {
                this.modalEditar.classList.add('hidden');
            },
            
            salvarEdicao(e) {
                e.preventDefault();
                
                const dadosAtualizados = {
                    titulo: this.tituloEditarInput.value.trim(),
                    descricao: this.descricaoEditarInput.value.trim(),
                    categoria: this.categoriaEditarInput.value.trim() || 'Geral',
                    prioridade: this.prioridadeEditarInput.value,
                    dataVencimento: this.dataVencimentoEditarInput.value
                };
                
                if (!dadosAtualizados.titulo) {
                    alert('Por favor, insira um título para a tarefa');
                    return;
                }
                
                const id = parseInt(this.idEditarInput.value);
                bancoDeDados.atualizarTarefa(id, dadosAtualizados);
                this.atualizarListaTarefas();
                this.atualizarEstatisticas();
                this.fecharModal();
            },
            
            excluirTarefa(id) {
                if (confirm('Tem certeza que deseja excluir esta tarefa?')) {
                    bancoDeDados.removerTarefa(id);
                    this.atualizarListaTarefas();
                    this.atualizarEstatisticas();
                }
            },
            
            aplicarFiltro(botao) {
                this.filtroAtual = botao.getAttribute('data-filtro');
                
                this.botoesFiltro.forEach(b => {
                    b.classList.remove('filtro-ativo', 'bg-blue-500', 'text-white');
                    b.classList.add('border-gray-300', 'hover:bg-gray-50');
                });
                
                botao.classList.remove('border-gray-300', 'hover:bg-gray-50');
                botao.classList.add('filtro-ativo');
                
                this.atualizarListaTarefas();
            },
            
            limparTarefasConcluidas() {
                if (confirm('Tem certeza que deseja remover todas as tarefas concluídas?')) {
                    bancoDeDados.limparConcluidas();
                    this.atualizarListaTarefas();
                    this.atualizarEstatisticas();
                }
            },
            
            exportarTarefas() {
                const tarefas = bancoDeDados.obterTarefas();
                const data = JSON.stringify(tarefas, null, 2);
                const blob = new Blob([data], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                
                const a = document.createElement('a');
                a.href = url;
                a.download = `tarefas_${new Date().toISOString().split('T')[0]}.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            },
            
            atualizarEstatisticas() {
                const tarefas = bancoDeDados.obterTarefas();
                const total = tarefas.length;
                const concluidas = tarefas.filter(t => t.concluida).length;
                const pendentes = total - concluidas;
                const altaPrioridade = tarefas.filter(t => t.prioridade === 'alta').length;
                
                this.totalTarefas.textContent = total;
                this.tarefasConcluidas.textContent = concluidas;
                this.tarefasPendentes.textContent = pendentes;
                this.tarefasPrioridadeAlta.textContent = altaPrioridade;
            }
        };

        document.addEventListener('DOMContentLoaded', () => {
            aplicacao.inicializar();
        });