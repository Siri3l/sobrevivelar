-- Segunda leva de conteúdo de demonstração. Não duplica títulos ao repetir.
BEGIN;
SELECT pg_advisory_xact_lock(hashtext('sobrevivelar:guias-de-teste'));
INSERT INTO public.categories (name) VALUES ('Prevenção doméstica') ON CONFLICT (name) DO NOTHING;

WITH examples(category, title, summary, body, risk) AS (VALUES
  ('Prevenção doméstica', 'Como lidar com insetos em casa', 'Prevenção para formigas, baratas e mosquitos com limpeza, vedação e eliminação de água parada.', '# Materiais
- Luvas
- pano
- recipientes com tampa
- saco de lixo
- lanterna

# Passo a passo
1. Se aparecerem formigas, baratas ou mosquitos, observe por onde entram. Anote o local e o horário sem tocar nos insetos.
2. Retire migalhas, lave recipientes sujos e guarde os alimentos em potes fechados.
3. Esvazie recipientes ao ar livre que possam acumular água e mantenha reservatórios e lixeiras tampados.
4. Verifique e vede frestas acessíveis e instale ou repare telas. Observe se a presença diminui nos dias seguintes.

# Atenção
Não mexa em ninhos ou colmeias e não use venenos sem identificação ou receitas caseiras. Para focos persistentes, procure o serviço municipal de vigilância ou uma empresa licenciada. Use saneantes regularizados apenas conforme o rótulo.', 'medium'),
  ('Prevenção doméstica', 'Identificar pontos de entrada de insetos', 'Inspecione telas, frestas e áreas próximas às portas.', '# Materiais
- Lanterna
- papel
- caneta

# Passo a passo
1. Observe portas e janelas com a iluminação ligada.
2. Anote frestas e telas rasgadas por cômodo.
3. Combine o reparo com quem cuida da manutenção.

# Atenção
Evite subir em bancos instáveis para inspecionar pontos altos.', 'low'),
  ('Prevenção doméstica', 'Esvaziar o pratinho de vasos de plantas', 'Reduza o acúmulo de água nos recipientes das plantas.', '# Materiais
- Luvas
- escova exclusiva para os vasos

# Passo a passo
1. Recolha os pratinhos da área externa.
2. Descarte a água e escove as superfícies do recipiente.
3. Reveja após chuva ou rega.

# Atenção
Não despeje produtos químicos no jardim ou em ralos de água de chuva.', 'low'),
  ('Prevenção doméstica', 'Manter o lixo orgânico bem fechado', 'Organize a retirada dos resíduos para evitar odores e acesso de insetos.', '# Materiais
- Lixeira com tampa
- sacos resistentes

# Passo a passo
1. Use um saco apropriado para o tamanho da lixeira.
2. Feche o saco antes de ele transbordar.
3. Lave e seque a lixeira se houver vazamento.

# Atenção
Siga os horários da coleta e separe materiais cortantes de forma segura.', 'low'),
  ('Prevenção doméstica', 'Guardar ração de animais em casa', 'Mantenha a ração organizada e os horários de limpeza visíveis.', '# Materiais
- Recipiente fechado
- etiqueta
- pano

# Passo a passo
1. Mantenha o rótulo e siga as instruções de armazenamento da embalagem.
2. Recolha sobras conforme a rotina do animal e limpe a área de alimentação.
3. Anote a data de abertura no recipiente.

# Atenção
Não misture ração nova a sobras antigas do recipiente.', 'low'),
  ('Prevenção doméstica', 'Conferir telas e vedações depois da chuva', 'Revise a passagem de água e os pontos abertos sem subir no telhado.', '# Materiais
- Lanterna
- bloco de notas

# Passo a passo
1. Observe de um local seguro se houve entrada de água.
2. Confira se telas e borrachas acessíveis continuam firmes.
3. Anote rachaduras e umidade recorrente para avaliação.

# Atenção
Evite mexer em janelas altas por fora ou acessar telhados.', 'low'),
  ('Prevenção doméstica', 'Montar uma revisão mensal de segurança doméstica', 'Organize pequenos cuidados e lembretes de segurança.', '# Materiais
- Lista
- calendário

# Passo a passo
1. Liste passagens, tapetes e suportes que precisam ser revistos.
2. Retire obstáculos ao caminhar pelos cômodos.
3. Agende a revisão de itens que precisam de reparo.

# Atenção
Deixe a avaliação elétrica e estrutural para profissionais habilitados.', 'low'),
  ('Prevenção doméstica', 'Conferir pacotes fechados ao organizar a despensa', 'Identifique embalagens com sinais de dano antes de guardá-las.', '# Materiais
- Pano seco
- bandeja

# Passo a passo
1. Observe rasgos, aberturas e sinais incomuns na embalagem.
2. Separe o pacote danificado dos demais e confira a orientação do fabricante.
3. Limpe migalhas da prateleira antes de guardar os itens.

# Atenção
Em caso de sinais de infestação, isole os itens afetados e procure orientação local.', 'low'),
  ('Cozinha', 'Separar panos de cozinha por uso', 'Identifique panos para bancada, mãos e secagem de utensílios.', '# Materiais
- Panos limpos
- ganchos
- etiquetas

# Passo a passo
1. Reserve um pano por função.
2. Use locais separados para pendurar os panos.
3. Troque e lave os que estiverem sujos ou úmidos.

# Atenção
Evite usar o mesmo pano de limpeza da bancada para secar a louça.', 'low'),
  ('Cozinha', 'Limpar o escorredor de louça', 'Retire água acumulada da bandeja do escorredor.', '# Materiais
- Esponja macia
- detergente neutro
- pano

# Passo a passo
1. Retire a louça seca e desmonte apenas as partes removíveis.
2. Lave bandeja e grade conforme o material.
3. Seque antes de recolocar na bancada.

# Atenção
Confira se a água volta a escoar sem acumular.', 'low'),
  ('Cozinha', 'Organizar a porta da geladeira', 'Deixe os itens visíveis e encontre o que usa com frequência.', '# Materiais
- Pano
- bandeja
- etiquetas

# Passo a passo
1. Retire os itens de uma prateleira de cada vez.
2. Limpe em conformidade com o manual.
3. Recoloque os produtos apenas se puderem ser guardados nessa área conforme o rótulo.

# Atenção
Respeite as condições de conservação indicadas na embalagem.', 'low'),
  ('Cozinha', 'Arrumar o armário de panelas', 'Evite pilhas instáveis e facilite o acesso às tampas.', '# Materiais
- Divisórias
- suporte
- pano

# Passo a passo
1. Retire as panelas uma a uma.
2. Separe por tamanho e frequências de uso.
3. Coloque as mais pesadas na parte baixa e reúna as tampas.

# Atenção
Evite empilhar acima da altura segura da prateleira.', 'low'),
  ('Cozinha', 'Limpar respingos da porta do micro-ondas', 'Cuide da parte externa do aparelho seguindo o manual.', '# Materiais
- Pano macio
- manual do aparelho

# Passo a passo
1. Espere o aparelho esfriar.
2. Passe um pano bem torcido somente onde o manual permitir.
3. Seque antes de usar novamente.

# Atenção
Não borrife líquidos nas aberturas nem desmonte o aparelho.', 'low'),
  ('Cozinha', 'Separar receitas de uso frequente', 'Crie um conjunto curto de receitas para os dias corridos.', '# Materiais
- Pasta
- etiquetas

# Passo a passo
1. Escolha receitas que costuma preparar.
2. Agrupe por tempo ou tipo de refeição.
3. Revise a lista depois de algumas semanas.

# Atenção
Confira as instruções de conservação dos ingredientes.', 'low'),
  ('Cozinha', 'Organizar garrafas reutilizáveis', 'Mantenha cada garrafa junto dos acessórios que pertencem a ela.', '# Materiais
- Suporte lavável
- pano

# Passo a passo
1. Separe garrafas, tampas e bicos por modelo.
2. Confira quais podem ser lavados juntos conforme o fabricante.
3. Deixe secar totalmente antes de guardar.

# Atenção
Troque peças rachadas ou difíceis de higienizar conforme o fabricante.', 'low'),
  ('Lavanderia', 'Preparar uma carga pequena de roupas', 'Escolha peças com cuidados semelhantes antes da lavagem.', '# Materiais
- Cesto
- etiquetas
- manual da lavadora

# Passo a passo
1. Leia as etiquetas e reúna peças com requisitos parecidos.
2. Verifique o limite da máquina.
3. Use apenas o produto e a quantidade indicados.

# Atenção
Não force uma carga acima da capacidade do aparelho.', 'low'),
  ('Lavanderia', 'Guardar prendedores do varal', 'Reúna prendedores e descarte peças danificadas.', '# Materiais
- Cesto ventilado
- pano seco

# Passo a passo
1. Recolha os prendedores após retirar as roupas.
2. Separe os quebrados e deixe os úmidos secarem.
3. Guarde o cesto em lugar protegido.

# Atenção
Evite deixar peças pequenas no chão ou perto de crianças.', 'low'),
  ('Lavanderia', 'Separar roupas que precisam de conserto', 'Reserve um local para itens com botão faltando ou costura solta.', '# Materiais
- Cesto identificado
- etiquetas

# Passo a passo
1. Revise as roupas antes de guardar.
2. Identifique a peça e o conserto necessário.
3. Separe por prioridade para levar à costureira.

# Atenção
Guarde alfinetes e agulhas em recipiente fechado.', 'low'),
  ('Lavanderia', 'Organizar a área ao redor da lavadora', 'Mantenha livres a tampa, a ventilação e o acesso ao aparelho.', '# Materiais
- Cestos
- pano seco

# Passo a passo
1. Retire objetos apoiados em cima da lavadora.
2. Agrupe produtos em um local estável ao lado.
3. Confira espaço para abrir a tampa sem bater em objetos.

# Atenção
Não mova conexões de água ou energia para reorganizar a área.', 'low'),
  ('Lavanderia', 'Separar peças delicadas para lavar', 'Identifique peças que precisam de um ciclo específico.', '# Materiais
- Cesto separado
- etiquetas
- saco de lavagem

# Passo a passo
1. Verifique as etiquetas.
2. Agrupe peças com o mesmo cuidado.
3. Use saco protetor apenas quando adequado ao tecido e ao ciclo.

# Atenção
Não use a máquina em peças com indicação exclusiva de lavagem manual.', 'low'),
  ('Lavanderia', 'Dobrar camisetas para ver todas na gaveta', 'Organize as camisetas em fileiras para encontrá-las.', '# Materiais
- Gaveta
- divisórias

# Passo a passo
1. Dobre as camisetas em tamanhos semelhantes.
2. Coloque as peças em fileiras.
3. Deixe no início as mais usadas.

# Atenção
Reserve espaço para tirar uma peça sem puxar as outras.', 'low'),
  ('Banheiro', 'Manter o piso do banheiro seco após o banho', 'Crie uma rotina curta para retirar respingos e reduzir escorregões.', '# Materiais
- Rodo
- pano de piso
- suporte

# Passo a passo
1. Retire o excesso de água com um rodo adequado ao piso.
2. Seque respingos fora do box.
3. Pendure o pano para secar.

# Atenção
Evite circular pelo piso molhado.', 'low'),
  ('Banheiro', 'Organizar os itens de higiene do box', 'Agrupe frascos sem bloquear a passagem e a drenagem.', '# Materiais
- Cesto lavável
- suporte firme

# Passo a passo
1. Retire frascos vazios.
2. Reúna os itens de uso diário em um suporte firme.
3. Deixe a área de escoamento livre.

# Atenção
Apoie frascos pesados apenas em superfícies estáveis.', 'low'),
  ('Banheiro', 'Separar os itens de banho para levar em viagem', 'Organize frascos pequenos e evite vazamentos na bagagem.', '# Materiais
- Nécessaire
- etiquetas
- sacos fecháveis

# Passo a passo
1. Escolha o essencial para o período.
2. Confirme se todas as embalagens estão fechadas e identificadas.
3. Guarde líquidos em saco separado.

# Atenção
Mantenha rótulos ou anote o conteúdo de cada frasco.', 'low'),
  ('Banheiro', 'Conferir suportes da cortina do box', 'Reconheça ganchos soltos e pontos de desgaste na cortina.', '# Materiais
- Lanterna
- caderno

# Passo a passo
1. Observe os ganchos acessíveis com o piso seco.
2. Anote se há rasgos ou fixação instável.
3. Consulte instruções ou peça ajuda para trocar o suporte.

# Atenção
Nunca use a barra da cortina como apoio.', 'low'),
  ('Banheiro', 'Preparar uma reserva de toalhas para visitas', 'Deixe toalhas limpas e identificadas para uso eventual.', '# Materiais
- Prateleira seca
- cesto

# Passo a passo
1. Separe toalhas completamente secas.
2. Monte pequenas pilhas por tamanho.
3. Indique à visita onde encontrar as reservas e deixar as usadas.

# Atenção
Evite guardar roupa seca ao lado de peças úmidas.', 'low'),
  ('Banheiro', 'Conferir o armário de higiene antes de comprar', 'Evite estocar produtos repetidos e encontre os em uso.', '# Materiais
- Lista de estoque
- cestos

# Passo a passo
1. Agrupe os produtos fechados e os abertos.
2. Observe data e condição das embalagens.
3. Anote apenas os itens próximos de acabar.

# Atenção
Siga as indicações do rótulo sobre o prazo depois de aberto.', 'low'),
  ('Organização', 'Criar um ponto de recarga para aparelhos', 'Reúna os cabos usados no dia a dia em uma área bem ventilada.', '# Materiais
- Organizador
- etiquetas

# Passo a passo
1. Identifique a qual aparelho pertence cada cabo.
2. Organize de modo que os cabos não atravessem a passagem.
3. Descarte acessórios danificados conforme a orientação local.

# Atenção
Não cubra carregadores em uso e evite cabos ou tomadas danificadas.', 'low'),
  ('Organização', 'Guardar bolsas e mochilas sem amassar', 'Crie uma área para bolsas de uso diário e modelos de reserva.', '# Materiais
- Prateleira
- caixas
- papel limpo

# Passo a passo
1. Esvazie bolsos e retire objetos pesados.
2. Organize bolsas por frequência de uso.
3. Apoie cada modelo de acordo com sua estrutura.

# Atenção
Não pendure peso excessivo em ganchos frágeis.', 'low'),
  ('Organização', 'Identificar caixas guardadas', 'Encontre objetos sem abrir todas as caixas do armário.', '# Materiais
- Etiquetas
- caneta
- lista

# Passo a passo
1. Separe as caixas por tipo de conteúdo.
2. Escreva a identificação em um lado que fique visível.
3. Anote a prateleira onde cada caixa foi colocada.

# Atenção
Coloque caixas pesadas em prateleiras baixas e firmes.', 'low'),
  ('Organização', 'Criar uma caixa para objetos sem lugar', 'Organize itens temporários sem misturar documentos e chaves.', '# Materiais
- Caixa aberta
- etiqueta

# Passo a passo
1. Escolha uma caixa pequena para objetos a guardar.
2. Revise o conteúdo em um dia fixo da semana.
3. Devolva o que tem lugar e decida sobre os itens restantes.

# Atenção
Não use a caixa para itens que exigem acesso imediato.', 'low'),
  ('Organização', 'Organizar meias em pares', 'Facilite a escolha e descubra pares incompletos.', '# Materiais
- Divisórias
- saco pequeno

# Passo a passo
1. Separe meias em pares após secar.
2. Agrupe por tipo ou tamanho.
3. Reserve um espaço para peças sem par e revise depois.

# Atenção
Evite guardar meias antes de estarem totalmente secas.', 'low'),
  ('Organização', 'Guardar materiais de artesanato em segurança', 'Deixe visíveis materiais usados juntos e proteja acessórios pequenos.', '# Materiais
- Potes fechados
- gavetas
- etiquetas

# Passo a passo
1. Separe papel, linhas e acessórios.
2. Guarde itens pequenos em potes com tampa.
3. Marque a categoria de cada recipiente.

# Atenção
Mantenha ferramentas cortantes e produtos químicos longe de crianças.', 'low'),
  ('Organização', 'Criar um lugar para guardar correspondências', 'Separe cartas que precisam de resposta ou pagamento.', '# Materiais
- Duas bandejas
- etiquetas

# Passo a passo
1. Organize uma bandeja para entrada e outra para pendências.
2. Revise as correspondências e anote prazos.
3. Arquive ou descarte com cuidado o que já foi resolvido.

# Atenção
Proteja ou destrua adequadamente informações pessoais antes de descartar.', 'low'),
  ('Manutenção preventiva', 'Conferir o fechamento das janelas', 'Identifique folgas e pontos de entrada de vento observando por dentro.', '# Materiais
- Lanterna
- caderno

# Passo a passo
1. Abra e feche a janela com cuidado.
2. Observe folgas e anote se a trava funciona normalmente.
3. Peça avaliação de uma janela que esteja empenada ou solta.

# Atenção
Não se incline para fora nem tente consertar janelas instáveis.', 'low'),
  ('Manutenção preventiva', 'Verificar o estado das borrachas da geladeira', 'Observe deformações e resíduos na vedação da porta.', '# Materiais
- Pano macio
- manual

# Passo a passo
1. Confira onde a borracha não encosta bem.
2. Limpe a superfície conforme as orientações do manual.
3. Registre pontos soltos ou rasgados para assistência.

# Atenção
Não retire a vedação por conta própria se o manual não explicar como.', 'low'),
  ('Manutenção preventiva', 'Conferir pés e apoios de móveis', 'Identifique móveis que balançam ou riscam o piso.', '# Materiais
- Lanterna
- bloco de notas

# Passo a passo
1. Observe os pés sem inclinar o móvel sozinho.
2. Confira se os protetores estão no lugar.
3. Isole o móvel se houver instabilidade.

# Atenção
Não use calços improvisados em móveis pesados ou instáveis.', 'low'),
  ('Manutenção preventiva', 'Organizar a data de troca de filtros domésticos', 'Reúna modelos e prazos indicados pelos fabricantes.', '# Materiais
- Manual
- etiquetas
- calendário

# Passo a passo
1. Localize o modelo de cada filtro.
2. Anote quando foi instalado e o prazo recomendado.
3. Crie um lembrete para conferir antes da data.

# Atenção
Use acessórios indicados pelo fabricante.', 'low'),
  ('Manutenção preventiva', 'Registrar manchas de umidade que reaparecem', 'Ajude a identificar de onde vem a umidade antes de organizar a manutenção.', '# Materiais
- Celular
- calendário
- bloco de notas

# Passo a passo
1. Fotografe o ponto sem tocar no local.
2. Anote quando a mancha aparece ou aumenta.
3. Encaminhe as observações para avaliação de infiltração.

# Atenção
Se a umidade estiver próxima de instalação elétrica, evite a área e chame um profissional.', 'low'),
  ('Manutenção preventiva', 'Acompanhar pequenos reparos de um imóvel alugado', 'Registre solicitações e combine responsabilidades antes do serviço.', '# Materiais
- Contrato
- calendário
- pastas

# Passo a passo
1. Descreva o problema e guarde fotos e datas.
2. Confira o canal e as responsabilidades indicados no contrato.
3. Registre a solicitação e o prazo de retorno.

# Atenção
Reparos em instalações devem ser avaliados por pessoa habilitada.', 'low'),
  ('Quarto e sala', 'Organizar calçados na sapateira', 'Facilite a circulação e separe os pares de uso mais frequente.', '# Materiais
- Sapateira ventilada
- pano seco

# Passo a passo
1. Reúna os pares por uso.
2. Deixe os mais frequentes ao alcance.
3. Guarde apenas calçados secos.

# Atenção
Evite deixar calçados no caminho de portas ou corredores.', 'low'),
  ('Quarto e sala', 'Preparar roupa de cama para a troca semanal', 'Separe o jogo limpo antes de retirar o usado.', '# Materiais
- Jogo de cama limpo
- cesto

# Passo a passo
1. Separe lençol, fronhas e demais peças do tamanho certo.
2. Recolha as peças usadas no cesto.
3. Estenda o jogo limpo e guarde os sobressalentes.

# Atenção
Se a roupa estiver úmida, deixe secar antes de guardá-la no cesto fechado.', 'low'),
  ('Quarto e sala', 'Limpar a superfície da mesa de centro', 'Libere espaço de uso e retire a poeira do móvel.', '# Materiais
- Pano de microfibra
- bandeja

# Passo a passo
1. Reúna objetos pequenos em uma bandeja.
2. Remova a poeira com método compatível com o acabamento.
3. Devolva os itens de uso frequente.

# Atenção
Evite produtos abrasivos em superfícies delicadas.', 'low'),
  ('Quarto e sala', 'Separar cabos da TV por aparelho', 'Identifique os cabos sem desconectar ou alterar a instalação.', '# Materiais
- Etiquetas
- organizador
- lanterna

# Passo a passo
1. Observe a origem de cada cabo.
2. Identifique os que estiverem acessíveis.
3. Agrupe cabos de modo que não bloqueiem a ventilação.

# Atenção
Não manipule cabos danificados nem mova a tomada.', 'low'),
  ('Quarto e sala', 'Deixar um espaço para apoiar objetos à noite', 'Organize a mesa de cabeceira para encontrar itens facilmente.', '# Materiais
- Bandeja
- pano seco

# Passo a passo
1. Retire o que não usa antes de dormir.
2. Escolha um lugar para óculos e telefone.
3. Mantenha uma área livre de objetos soltos.

# Atenção
Evite líquidos próximos a cabos, tomadas e aparelhos.', 'low'),
  ('Rotina e economia', 'Conferir o orçamento antes das compras', 'Defina quanto pretende gastar e priorize os itens necessários.', '# Materiais
- Lista de compras
- controle de gastos

# Passo a passo
1. Revise o que já existe em casa.
2. Defina um valor para as compras planejadas.
3. Confira o total no caixa e registre o gasto.

# Atenção
Evite anotar senhas e dados de pagamento na lista.', 'low'),
  ('Rotina e economia', 'Organizar uma lista de tarefas para o fim de semana', 'Distribua as tarefas por tempo disponível e prioridade.', '# Materiais
- Agenda
- lista curta

# Passo a passo
1. Escolha primeiro o que precisa ser feito nesse fim de semana.
2. Separe tarefas rápidas das demoradas.
3. Agende apenas o que cabe no tempo disponível.

# Atenção
Reserve tempo suficiente para as tarefas que exigem atenção.', 'low'),
  ('Rotina e economia', 'Revisar as compras que se repetem mensalmente', 'Descubra quais itens acabam antes do previsto ou acumulam em casa.', '# Materiais
- Recibos
- lista de estoque

# Passo a passo
1. Liste os itens mais recorrentes.
2. Compare quantidade comprada e estoque restante.
3. Ajuste a estimativa para o mês seguinte.

# Atenção
Considere mudanças de rotina antes de aumentar a compra.', 'low'),
  ('Rotina e economia', 'Conferir recibos depois de pagar as contas', 'Guarde os comprovantes e identifique o pagamento a que pertencem.', '# Materiais
- Pasta
- calendário

# Passo a passo
1. Reúna os comprovantes do mês.
2. Associe cada um à conta e ao valor correspondentes.
3. Arquive os comprovantes sem compartilhar dados pessoais.

# Atenção
Ao encontrar uma diferença, consulte o comprovante ou o canal oficial do serviço.', 'low'),
  ('Rotina e economia', 'Preparar uma rotina de cuidados em casa compartilhada', 'Combine quem faz cada tarefa e quando ela será revisada.', '# Materiais
- Agenda compartilhada
- lista de tarefas

# Passo a passo
1. Liste as tarefas que se repetem.
2. Defina responsáveis e datas com todos os moradores.
3. Revise a divisão ao fim da primeira semana.

# Atenção
Ajuste a divisão quando uma pessoa não puder cumprir a tarefa.', 'low')
)
INSERT INTO public.guides (category_id, title, summary, body, risk_level, status, published_at)
SELECT c.id, e.title, e.summary, e.body, e.risk, 'published', now()
FROM examples e JOIN public.categories c ON c.name = e.category
WHERE NOT EXISTS (SELECT 1 FROM public.guides g WHERE g.title = e.title);
COMMIT;
