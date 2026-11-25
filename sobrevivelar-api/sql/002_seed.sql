-- Conteúdo de EXEMPLO para testes. Substitua por guias reais revisados.
insert into categories (name) values ('Hidráulica'), ('Limpeza') on conflict do nothing;

insert into guides (category_id, title, summary, body, risk_level, status, published_at)
select id, 'Como desentupir o sifão da pia', 'Passo a passo para pia que não escoa.',
$b$# Materiais
Balde, luvas, pano e um pouco de detergente.

# Passo a passo
Coloque o balde embaixo do sifão. Com luvas, gire a rosca do copo do sifão até soltá-lo. Remova resíduos acumulados, lave o copo em outra pia e recoloque, apertando com a mão.

# Atenção
Não misture produtos desentupidores com cloro ou água sanitária. Se a água continuar sem escoar, chame um encanador.$b$,
'medium', 'published', now() from categories where name = 'Hidráulica';

insert into guides (category_id, title, summary, body, risk_level, status, published_at)
select id, 'Como remover mofo de paredes', 'Limpeza de manchas de mofo em ambientes internos.',
$b$# Materiais
Luvas, máscara, pano, escova macia e detergente neutro.

# Passo a passo
Ventile o ambiente. Use luvas e máscara. Esfregue a área com pano e detergente neutro diluído em água e deixe secar bem.

# Atenção
Nunca misture água sanitária com outros produtos de limpeza. Mofo recorrente pode indicar infiltração: procure um profissional.$b$,
'medium', 'published', now() from categories where name = 'Limpeza';
