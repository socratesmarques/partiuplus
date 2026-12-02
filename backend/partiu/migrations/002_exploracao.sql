ALTER TABLE challenges ADD COLUMN available_from date NOT NULL DEFAULT '-infinity';

INSERT INTO challenges (id, position, subject, title, summary, prompt, options, correct_option, hint, explanation, minutes, xp)
VALUES
('eco',4,'Física','O eco do pátio','Descubra o percurso de um som.','Um som percorre 34 metros até uma parede e volta ao ponto de partida. Qual distância percorreu no total?', ARRAY['17 metros','34 metros','68 metros'],2,'Conte a ida e a volta.','O som percorreu 34 metros em cada sentido, totalizando 68 metros.',2,40),
('solucao',5,'Química','Sal à vista','Leia as pistas de uma solução.','Uma solução de 2 litros contém 6 gramas de sal. Qual é a concentração em g/L?',ARRAY['3 g/L','6 g/L','12 g/L'],0,'Divida a massa pelo volume.','Seis gramas divididos por dois litros resultam em três gramas por litro.',2,40),
('bits',6,'Computação','O painel do LSD','Investigue as combinações de três luzes.','Cada uma das três luzes pode estar acesa ou apagada. Quantos padrões diferentes existem?',ARRAY['3','6','8'],2,'Cada nova luz dobra as possibilidades.','Duas escolhas para cada uma das três luzes dão 2 × 2 × 2 = 8 padrões.',2,40),
('sombra',7,'Física','Teatro de sombras','Explore luz e sombra no campus.','Uma placa opaca fica entre uma lanterna e uma tela. Por que surge uma sombra na tela?',ARRAY['A placa bloqueia parte da luz','A tela produz escuridão','A luz atravessa toda a placa'],0,'Imagine o caminho da luz até a tela.','A placa impede que parte da luz chegue à tela. A região que recebe menos luz forma a sombra.',2,40),
('agua',8,'Química','Gotas na janela','Siga a transformação da água.','O vapor de água do ar forma gotículas em um vidro frio. Como se chama essa mudança?',ARRAY['Fusão','Condensação','Evaporação'],1,'A água passou do estado gasoso para o líquido.','Na condensação, a água no estado gasoso passa ao estado líquido.',2,40),
('sequencia',9,'Computação','A senha da sequência','Descubra a regra usada pelo robô.','O LSD começa no número 1 e aplica a regra “multiplique por 2” três vezes. Qual número aparece no final?',ARRAY['6','4','8'],2,'A primeira aplicação leva de 1 a 2.','A sequência é 1, 2, 4 e 8. A regra é aplicada ao resultado de cada etapa.',2,40);

UPDATE challenges SET available_from=(now() AT TIME ZONE 'America/Fortaleza')::date + 1 WHERE position BETWEEN 4 AND 9;

CREATE TABLE push_identity (
    singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
    private_key text NOT NULL,
    public_key text NOT NULL
);
CREATE TABLE reminders (
    owner_hash text PRIMARY KEY,
    endpoint text UNIQUE NOT NULL,
    frequency smallint NOT NULL CHECK (frequency IN (1,7)),
    next_delivery timestamptz NOT NULL,
    failures integer NOT NULL DEFAULT 0
);
CREATE INDEX reminders_due ON reminders (next_delivery);
