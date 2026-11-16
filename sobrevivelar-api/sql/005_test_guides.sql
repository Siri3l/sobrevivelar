-- Guias de exemplo para testar busca e recuperação. Cada título é acrescentado uma vez.
BEGIN;
SELECT pg_advisory_xact_lock(hashtext('sobrevivelar:guias-de-teste'));
INSERT INTO public.categories (name) VALUES
  ('Limpeza'),
  ('Cozinha'),
  ('Lavanderia'),
  ('Banheiro'),
  ('Organização'),
  ('Manutenção preventiva'),
  ('Quarto e sala'),
  ('Rotina e economia')
ON CONFLICT (name) DO NOTHING;

WITH examples(category, title, summary, body, risk) AS (VALUES
  ('Limpeza', 'Limpar o espelho sem deixar marcas', 'Retire respingos e marcas de dedo do espelho.', '# Materiais
Panos de microfibra, água

# Passo a passo
Umedeça levemente um pano, passe no vidro e seque com o outro. Trate os cantos com uma ponta do pano.

# Atenção
Evite molhar a moldura e as bordas do espelho.', 'low'),
  ('Limpeza', 'Tirar poeira dos móveis', 'Organize a limpeza de mesas, estantes e prateleiras.', '# Materiais
Pano de microfibra, cesto

# Passo a passo
Libere uma prateleira de cada vez. Passe o pano de cima para baixo e devolva apenas os objetos que usa.

# Atenção
Use o método indicado para a madeira ou o acabamento do móvel.', 'low'),
  ('Limpeza', 'Limpar a mesa depois das refeições', 'Remova migalhas e respingos da mesa.', '# Materiais
Pano, água, detergente neutro

# Passo a passo
Recolha as migalhas. Passe um pano levemente úmido e seque a superfície antes de pôr objetos de volta.

# Atenção
Em madeira ou acabamento delicado, siga a orientação do fabricante.', 'low'),
  ('Limpeza', 'Lavar a lixeira doméstica', 'Retire resíduos do balde e deixe-o secar antes de usar.', '# Materiais
Luvas, esponja de limpeza, detergente

# Passo a passo
Retire o saco, descarte os resíduos e lave o balde com água e detergente. Enxágue e deixe secar.

# Atenção
Reserve a esponja da lixeira para essa tarefa.', 'low'),
  ('Limpeza', 'Limpar rodapés em casa', 'Remova poeira dos rodapés sem encharcar a parede.', '# Materiais
Escova macia, pano de microfibra

# Passo a passo
Solte a poeira com a escova. Passe o pano bem torcido e seque onde houver umidade.

# Atenção
Teste em um canto discreto se o rodapé for pintado.', 'low'),
  ('Limpeza', 'Limpar interruptores por fora', 'Retire marcas superficiais da placa do interruptor.', '# Materiais
Pano macio e seco

# Passo a passo
Passe um pano seco apenas na superfície externa da placa. Limpe as bordas com a ponta do pano.

# Atenção
Não desmonte nem jogue líquido. Se houver calor, cheiro de queimado ou peça solta, procure um eletricista.', 'medium'),
  ('Cozinha', 'Organizar a despensa por frequência de uso', 'Deixe os itens do dia a dia mais fáceis de encontrar.', '# Materiais
Cestos, etiquetas

# Passo a passo
Separe por tipo. Ponha os mais usados ao alcance e agrupe os sobressalentes atrás ou em outra prateleira.

# Atenção
Mantenha produtos de limpeza separados de alimentos.', 'low'),
  ('Cozinha', 'Separar produtos pela validade na despensa', 'Encontre primeiro o que vence antes.', '# Materiais
Etiquetas, caneta

# Passo a passo
Confira as datas nas embalagens. Traga à frente os itens com prazo mais curto e anote o que precisa usar.

# Atenção
Confira a orientação da embalagem para produtos já abertos.', 'low'),
  ('Cozinha', 'Organizar a gaveta de talheres', 'Encontre talheres e utensílios pequenos com facilidade.', '# Materiais
Divisórias, pano seco

# Passo a passo
Esvazie a gaveta, remova as migalhas e agrupe por uso. Reserve um espaço para os utensílios maiores.

# Atenção
Guarde lâminas com proteção e fora do alcance de crianças.', 'low'),
  ('Cozinha', 'Guardar tampas e potes sem ocupar espaço', 'Evite perder tampas e empilhar recipientes instáveis.', '# Materiais
Cesto baixo, potes limpos

# Passo a passo
Separe os potes por tamanho e combine cada tampa antes de guardar. Use um cesto para as tampas soltas.

# Atenção
Guarde tudo seco e retire recipientes quebrados.', 'low'),
  ('Cozinha', 'Organizar a bancada da cozinha', 'Reserve espaço livre para preparar as refeições.', '# Materiais
Bandeja, pano, cesto

# Passo a passo
Retire o que não usa todo dia. Reúna itens de uso frequente numa bandeja e deixe uma área livre para preparar alimentos.

# Atenção
Mantenha papel, panos e embalagens afastados do fogão.', 'low'),
  ('Cozinha', 'Montar uma lista de compras da semana', 'Confira o que falta antes de ir ao mercado.', '# Materiais
Lista de compras, planejamento da semana

# Passo a passo
Olhe despensa e geladeira antes de listar. Separe por seção do mercado e anote a quantidade de cada item.

# Atenção
Considere só a quantidade que costuma consumir.', 'low'),
  ('Lavanderia', 'Separar roupas claras e escuras', 'Organize as peças antes de lavar para evitar transferência de cor.', '# Materiais
Cestos, etiquetas das roupas

# Passo a passo
Separe claras, escuras e peças delicadas. Confira as etiquetas e lave separadamente as peças que soltam tinta.

# Atenção
Siga as instruções de lavagem de cada peça.', 'low'),
  ('Lavanderia', 'Entender os símbolos da etiqueta da roupa', 'Identifique as orientações de lavagem, secagem e passagem.', '# Materiais
Etiqueta da peça, guia do fabricante

# Passo a passo
Localize os símbolos e compare com o guia da marca. Separe as peças que pedem lavagem manual ou secagem à sombra.

# Atenção
Quando a indicação estiver apagada, evite tratamentos agressivos.', 'low'),
  ('Lavanderia', 'Pendurar roupas no varal sem amontoar', 'Melhore a circulação de ar entre as peças.', '# Materiais
Varal, prendedores

# Passo a passo
Sacuda cada peça e distribua com espaços entre elas. Pendure as mais pesadas em pontos firmes e siga a etiqueta de secagem.

# Atenção
Respeite o peso do varal e mantenha o piso seco.', 'low'),
  ('Lavanderia', 'Dobrar toalhas para o armário', 'Deixe as toalhas visíveis e fáceis de tirar da pilha.', '# Materiais
Toalhas secas, prateleira

# Passo a passo
Dobre em larguras parecidas. Agrupe toalhas de banho e rosto e deixe as mais antigas na frente.

# Atenção
Guarde somente toalhas completamente secas.', 'low'),
  ('Lavanderia', 'Organizar produtos de lavanderia', 'Separe detergentes e acessórios sem misturar embalagens.', '# Materiais
Bandeja, organizador

# Passo a passo
Agrupe produtos por função e mantenha os rótulos voltados à frente. Reserve uma bandeja para frascos em uso.

# Atenção
Mantenha os produtos nas embalagens originais e fora do alcance de crianças.', 'low'),
  ('Lavanderia', 'Conferir bolsos antes de lavar', 'Evite papel picado e objetos soltos dentro da lavagem.', '# Materiais
Cesto, recipiente pequeno

# Passo a passo
Passe cada peça pelas mãos, esvazie bolsos e retire acessórios soltos. Guarde as peças encontradas num recipiente separado.

# Atenção
Confira instruções do fabricante para zíperes e botões.', 'low'),
  ('Banheiro', 'Organizar a bancada do banheiro', 'Deixe itens de uso diário à mão sem lotar a bancada.', '# Materiais
Bandeja, pano seco

# Passo a passo
Guarde os itens menos usados. Reúna os essenciais numa bandeja lavável e revise o que está quase acabando.

# Atenção
Evite guardar embalagens de papel em locais sujeitos a respingos.', 'low'),
  ('Banheiro', 'Secar o tapete do banheiro', 'Evite guardar o tapete úmido depois do banho.', '# Materiais
Varal ou suporte ventilado

# Passo a passo
Retire o tapete do piso, estenda em local ventilado e devolva quando estiver seco.

# Atenção
Se o tapete escorregar, substitua por um com base adequada.', 'low'),
  ('Banheiro', 'Limpar o suporte de sabonete', 'Retire o acúmulo de sabonete e água da saboneteira.', '# Materiais
Escova macia, pano, detergente

# Passo a passo
Retire o sabonete, lave o suporte e desobstrua os furos de drenagem. Enxágue e deixe secar.

# Atenção
Evite usar uma escova de higiene pessoal para limpeza.', 'low'),
  ('Banheiro', 'Conferir água parada no box', 'Identifique sujeira superficial e sinais de ralo lento.', '# Materiais
Luvas, saco para resíduos

# Passo a passo
Espere o piso secar o suficiente para trabalhar sem escorregar. Retire cabelos visíveis sobre a grade com luvas. Observe se o escoamento melhora.

# Atenção
Se a água voltar pelo ralo ou continuar acumulando, chame um encanador.', 'low'),
  ('Banheiro', 'Planejar a reposição de papel higiênico', 'Controle o estoque do banheiro sem guardar volumes demais.', '# Materiais
Cesto seco, lista de compras

# Passo a passo
Separe um local seco para os rolos. Defina uma quantidade mínima e anote a reposição quando chegar nela.

# Atenção
Guarde longe de respingos e do piso molhado.', 'low'),
  ('Banheiro', 'Organizar toalhas em uso no banheiro', 'Identifique a toalha de cada pessoa e deixe espaço para secar.', '# Materiais
Ganchos firmes, etiquetas

# Passo a passo
Distribua as toalhas em suportes separados. Deixe espaço entre elas e leve para secar em local ventilado quando necessário.

# Atenção
Verifique se os suportes aguentam o peso das toalhas úmidas.', 'low'),
  ('Organização', 'Montar um lugar para chaves e carteira', 'Defina um ponto de chegada para os objetos mais usados.', '# Materiais
Bandeja, gancho apropriado

# Passo a passo
Escolha um local fácil de alcançar na entrada. Separe um espaço para chaves e outro para carteira. Devolva os itens ao chegar.

# Atenção
Evite deixar chaves visíveis do lado de fora.', 'low'),
  ('Organização', 'Organizar papéis e contas da casa', 'Separe documentos que exigem ação dos que precisam ser guardados.', '# Materiais
Pastas, etiquetas

# Passo a passo
Use uma pasta para pendências e outra para arquivos. Ordene os documentos por tema ou mês e revise as pendências semanalmente.

# Atenção
Guarde documentos pessoais em local protegido.', 'low'),
  ('Organização', 'Separar objetos para doação', 'Escolha o que pode ser doado e prepare a entrega.', '# Materiais
Caixas, etiquetas

# Passo a passo
Separe objetos em bom estado por tipo. Confira se estão limpos e confirme o que o ponto de coleta recebe.

# Atenção
Remova documentos e dados pessoais antes de doar.', 'low'),
  ('Organização', 'Arrumar uma gaveta cheia', 'Organize uma gaveta pequena sem espalhar bagunça pela casa.', '# Materiais
Caixa, divisórias

# Passo a passo
Esvazie uma gaveta de cada vez. Separe por uso, retire duplicatas e devolva os objetos mais usados para a frente.

# Atenção
Evite guardar itens pesados em divisórias frágeis.', 'low'),
  ('Organização', 'Liberar a passagem na entrada', 'Deixe a circulação sem caixas, bolsas ou calçados pelo chão.', '# Materiais
Cesto, sapateira

# Passo a passo
Separe um espaço fora da passagem para os calçados em uso. Retire caixas acumuladas e teste a abertura completa da porta.

# Atenção
Mantenha as saídas e rotas de circulação livres.', 'low'),
  ('Organização', 'Organizar ferramentas pequenas', 'Encontre fita métrica, chaves e acessórios sem misturá-los.', '# Materiais
Caixa com fecho, divisórias

# Passo a passo
Agrupe por função. Separe acessórios pequenos em compartimentos e devolva as ferramentas limpas e secas após o uso.

# Atenção
Guarde ferramentas cortantes protegidas e fora do alcance de crianças.', 'low'),
  ('Manutenção preventiva', 'Verificar borrachas de vedação de portas', 'Observe desgaste e frestas sem desmontar a porta.', '# Materiais
Lanterna, pano seco

# Passo a passo
Inspecione a borracha com a porta parada. Retire poeira superficial e anote pontos rachados ou soltos para manutenção.

# Atenção
Não force a retirada de peças fixas. Procure assistência se a porta não fechar.', 'low'),
  ('Manutenção preventiva', 'Identificar o registro geral de água', 'Localize o ponto de fechamento antes de precisar dele.', '# Materiais
Etiquetas, lanterna

# Passo a passo
Procure a identificação no imóvel ou confirme com a administração do prédio. Marque o local e informe quem mora com você.

# Atenção
Se o registro estiver travado ou pertencer à rede comum, fale com a administração ou um encanador.', 'low'),
  ('Manutenção preventiva', 'Observar vazamentos embaixo da pia', 'Identifique sinais de goteira e umidade no gabinete.', '# Materiais
Lanterna, pano seco

# Passo a passo
Retire objetos do gabinete, seque a área e observe de onde surge a umidade durante o uso normal da pia. Anote ou fotografe o ponto.

# Atenção
Se houver vazamento contínuo, procure um encanador.', 'low'),
  ('Manutenção preventiva', 'Organizar manuais e garantias de aparelhos', 'Reúna as informações para manutenção e atendimento.', '# Materiais
Pasta, etiquetas, câmera

# Passo a passo
Registre modelo, número de série e data de compra. Agrupe manual e recibo de cada aparelho em uma pasta.

# Atenção
Consulte o manual antes de realizar qualquer manutenção.', 'low'),
  ('Manutenção preventiva', 'Verificar puxadores soltos de armários', 'Identifique quais puxadores precisam de atenção.', '# Materiais
Pano, bloco de notas

# Passo a passo
Observe se o puxador gira ou se a base está danificada. Liste os pontos por cômodo para ajustar conforme o fabricante.

# Atenção
Se a porta estiver instável, evite usá-la até receber manutenção.', 'low'),
  ('Manutenção preventiva', 'Planejar inspeções domésticas mensais', 'Registre pequenos sinais de desgaste antes que se acumulem.', '# Materiais
Lista, calendário, lanterna

# Passo a passo
Faça um percurso pelos cômodos. Observe manchas, frestas, dobradiças e sinais de gotejamento. Registre o que mudou e programe a próxima inspeção.

# Atenção
Nunca abra quadros elétricos ou equipamentos durante a inspeção.', 'low'),
  ('Quarto e sala', 'Organizar roupa de cama por conjunto', 'Guarde cada jogo de cama com suas fronhas.', '# Materiais
Prateleira, caixas leves

# Passo a passo
Separe por tamanho de cama. Dobre o conjunto e reúna as peças usando uma das fronhas ou um organizador.

# Atenção
Guarde as peças completamente secas.', 'low'),
  ('Quarto e sala', 'Guardar mantas de uso frequente', 'Mantenha as mantas à mão e sem acumular no sofá.', '# Materiais
Cesto ventilado

# Passo a passo
Dobre as mantas secas e coloque em um cesto próximo ao sofá. Separe as que precisam de lavagem.

# Atenção
Siga a etiqueta de lavagem de cada manta.', 'low'),
  ('Quarto e sala', 'Organizar a mesa de estudo', 'Reserve área para escrever e encontre materiais rapidamente.', '# Materiais
Bandeja, porta-lápis

# Passo a passo
Separe o material em uso dos itens de arquivo. Deixe a área central livre e recolha os papéis ao terminar.

# Atenção
Mantenha bebidas afastadas de tomadas e aparelhos.', 'low'),
  ('Quarto e sala', 'Organizar livros e revistas', 'Distribua o peso da estante e encontre os títulos usados.', '# Materiais
Pano seco, aparadores

# Passo a passo
Retire os itens em pequenos grupos. Limpe a prateleira e organize títulos por tema. Coloque os volumes mais pesados em prateleiras baixas.

# Atenção
Respeite a capacidade da estante.', 'low'),
  ('Quarto e sala', 'Separar roupas para a estação', 'Deixe acessíveis as roupas adequadas para a estação atual.', '# Materiais
Caixas, etiquetas

# Passo a passo
Organize as peças secas por uso. Guarde as de outra estação em caixas identificadas e deixe espaço para circular ar.

# Atenção
Revise as peças antes de fechar as caixas.', 'low'),
  ('Quarto e sala', 'Guardar controles remotos e acessórios', 'Defina um lugar fixo para os controles da sala.', '# Materiais
Bandeja, estojo

# Passo a passo
Reúna os controles e acessórios num ponto próximo ao sofá. Identifique aqueles que parecem iguais.

# Atenção
Siga as instruções do fabricante para retirar e descartar pilhas antigas.', 'low'),
  ('Rotina e economia', 'Planejar uma rotina semanal de limpeza', 'Distribua tarefas pequenas ao longo da semana.', '# Materiais
Calendário, lista de tarefas

# Passo a passo
Separe por cômodo. Escolha dias e estime o tempo de cada tarefa. Ajuste o planejamento após uma semana.

# Atenção
Divida tarefas longas em etapas que caibam na rotina.', 'low'),
  ('Rotina e economia', 'Criar um calendário de contas domésticas', 'Acompanhe vencimentos e registre o que já foi pago.', '# Materiais
Agenda, contas recentes

# Passo a passo
Anote nome, data e valor das contas. Confira os dados no documento original e marque a conta quando pagar.

# Atenção
Revise mudanças de valor e de vencimento a cada mês.', 'low'),
  ('Rotina e economia', 'Registrar os gastos da casa', 'Acompanhe compras, serviços e contas por categoria.', '# Materiais
Recibos, controle de gastos

# Passo a passo
Anote o valor e a data de cada compra. Use as mesmas categorias durante o mês e confira o total ao final.

# Atenção
Não registre números de cartão ou senhas nos campos de descrição.', 'low'),
  ('Rotina e economia', 'Preparar a casa antes de uma viagem', 'Confira as tarefas domésticas dos dias anteriores à saída.', '# Materiais
Lista, calendário

# Passo a passo
Revise a validade dos produtos, organize o lixo e separe chaves e contatos. Confira os itens finais no dia da saída.

# Atenção
Combine com uma pessoa de confiança o que precisa de acompanhamento.', 'low'),
  ('Rotina e economia', 'Montar um estoque mínimo de itens domésticos', 'Evite ficar sem itens de uso frequente ou comprar em excesso.', '# Materiais
Lista de estoque, etiquetas

# Passo a passo
Escolha os produtos de uso regular. Defina uma quantidade mínima e revise o estoque antes das compras.

# Atenção
Adequar a quantidade ao espaço disponível e ao ritmo de consumo.', 'low'),
  ('Rotina e economia', 'Organizar a separação de recicláveis', 'Prepare um espaço simples para separar os resíduos recicláveis.', '# Materiais
Lixeira identificada, recipiente seco

# Passo a passo
Identifique os recipientes, separe materiais conforme a coleta da sua cidade e acompanhe os dias de retirada.

# Atenção
Siga as orientações locais para pilhas, eletrônicos e materiais cortantes.', 'low')
)
INSERT INTO public.guides (category_id, title, summary, body, risk_level, status, published_at)
SELECT c.id, e.title, e.summary, e.body, e.risk, 'published', now()
FROM examples e JOIN public.categories c ON c.name = e.category
WHERE NOT EXISTS (SELECT 1 FROM public.guides g WHERE g.title = e.title);
COMMIT;
